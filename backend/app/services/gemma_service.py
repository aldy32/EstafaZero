import json
import logging
import re
import time
from pathlib import Path

from google import genai
from google.genai import types
from google.genai.errors import APIError
from pydantic import ValidationError

from app.core.config import settings
from app.models.schemas import FraudAnalysisResponse, RiskLevel

logger = logging.getLogger("estafazero.gemma")

PROMPT_PATH = Path(__file__).resolve().parent.parent / "prompts" / "fraud_analysis.txt"


class GemmaServiceError(Exception):
    """Error controlado en la comunicación o parseo con el motor de razonamiento."""


class GemmaService:
    def __init__(self) -> None:
        self._system_prompt = PROMPT_PATH.read_text(encoding="utf-8")

    def _get_client_for_model(self, model_id: str) -> genai.Client:
        if not settings.use_vertex_ai:
            if not settings.gemini_api_key:
                raise ValueError("GEMINI_API_KEY no está configurada en el entorno.")
            return genai.Client(api_key=settings.gemini_api_key)

        gemini_loc = getattr(settings, "gcp_gemini_location", "us-central1")
        location = settings.gcp_location if "gemma" in model_id.lower() else gemini_loc
        return genai.Client(vertexai=True, project=settings.gcp_project_id, location=location)

    @staticmethod
    def _extract_response_text(response: object) -> str:
        candidates = getattr(response, "candidates", None) or []
        if candidates:
            content = getattr(candidates[0], "content", None)
            parts = getattr(content, "parts", None) or []
            answer_parts = [
                p.text for p in parts
                if getattr(p, "text", None) and not getattr(p, "thought", False)
            ]
            if answer_parts:
                return "\n".join(answer_parts)
        return getattr(response, "text", "") or ""

    @staticmethod
    def _extract_json_object(raw_text: str) -> dict:
        cleaned = raw_text.strip()
        fence_match = re.search(r"```(?:json)?\s*(\{.*\})\s*```", cleaned, flags=re.DOTALL)
        if fence_match:
            cleaned = fence_match.group(1)
        else:
            brace_match = re.search(r"\{.*\}", cleaned, flags=re.DOTALL)
            if brace_match:
                cleaned = brace_match.group(0)
        return json.loads(cleaned, strict=False)

    @staticmethod
    def _normalize_payload(raw: dict) -> dict:
        risk_raw = str(raw.get("risk_level", "INCONCLUSIVE")).strip().upper()
        risk_map = {
            "LOW": "LOW", "BAJO": "LOW",
            "MEDIUM": "MEDIUM", "MEDIO": "MEDIUM",
            "HIGH": "HIGH", "ALTO": "HIGH",
            "CRITICAL": "CRITICAL", "CRITICO": "CRITICAL", "CRÍTICO": "CRITICAL",
            "INCONCLUSIVE": "INCONCLUSIVE",
        }

        def _as_str_list(value: object) -> list[str]:
            if value is None:
                return []
            if isinstance(value, str):
                return [value.strip()] if value.strip() else []
            if isinstance(value, list):
                items: list[str] = []
                for item in value:
                    if isinstance(item, str) and item.strip():
                        items.append(item.strip())
                    elif isinstance(item, dict):
                        text = " - ".join(str(v) for v in item.values() if v)
                        if text:
                            items.append(text)
                return items
            return [str(value)]

        normalized_sources: list[dict] = []
        if isinstance(raw.get("official_sources"), list):
            for src in raw["official_sources"]:
                if isinstance(src, dict) and src.get("url"):
                    normalized_sources.append({
                        "entity": str(src.get("entity") or "Canal Oficial"),
                        "url": str(src.get("url")),
                        "note": str(src.get("note") or "Verifica directamente en este canal oficial."),
                    })

        return {
            "risk_level": risk_map.get(risk_raw, "INCONCLUSIVE"),
            "fraud_type": str(raw.get("fraud_type") or "Posible intento de fraude"),
            "summary": str(raw.get("summary") or "Se detectaron señales de riesgo en el contenido analizado."),
            "evidence": _as_str_list(raw.get("evidence")),
            "recommendations": _as_str_list(raw.get("recommendations")),
            "official_sources": normalized_sources,
            "limitations": _as_str_list(raw.get("limitations")),
            "payment_verified": None,
        }

    async def reason_over_evidence(
        self,
        source_modality: str,
        untrusted_content: str,
        technical_signals: list[str] | None = None,
    ) -> FraudAnalysisResponse:
        start_time = time.perf_counter()

        signals_block = ""
        if technical_signals:
            formatted_signals = "\n".join(f"- {s}" for s in technical_signals)
            signals_block = f"Señales técnicas verificadas por herramientas del sistema:\n{formatted_signals}\n\n"

        payload = (
            f"Modalidad de entrada: {source_modality}\n"
            f"{signals_block}"
            f"<untrusted_input>\n{untrusted_content}\n</untrusted_input>"
        )

        config = types.GenerateContentConfig(
            system_instruction=self._system_prompt,
            temperature=0.2,
            max_output_tokens=2048,
            response_mime_type="application/json",
        )

        candidate_models = [settings.gemma_model_id]
        if settings.gemma_fallback_model_id and settings.gemma_fallback_model_id != settings.gemma_model_id:
            candidate_models.append(settings.gemma_fallback_model_id)

        response = None
        used_model = settings.gemma_model_id
        last_error: Exception | None = None

        for model_id in candidate_models:
            try:
                client = self._get_client_for_model(model_id)
                response = await client.aio.models.generate_content(
                    model=model_id,
                    contents=payload,
                    config=config,
                )
                used_model = model_id
                break
            except APIError as exc:
                last_error = exc
                code = getattr(exc, "code", None)
                logger.warning("Modelo %s no disponible (code=%s), probando respaldo...", model_id, code)
                if code not in (404, 429, 500, 502, 503, 504):
                    raise GemmaServiceError(f"Error del proveedor de IA: {exc.message}") from exc
            except Exception as exc:
                logger.exception("Fallo inesperado al invocar el motor de razonamiento")
                raise GemmaServiceError("No se pudo completar el análisis con IA.") from exc

        if response is None:
            raise GemmaServiceError(f"Los modelos están temporalmente saturados: {last_error}")

        raw_output = self._extract_response_text(response)
        latency_ms = round((time.perf_counter() - start_time) * 1000, 2)

        try:
            parsed_data = self._normalize_payload(self._extract_json_object(raw_output))
            result = FraudAnalysisResponse.model_validate(parsed_data)
        except (json.JSONDecodeError, ValidationError) as exc:
            logger.warning("Salida no estructurada (model=%s, err=%s)", used_model, type(exc).__name__)
            return FraudAnalysisResponse(
                risk_level=RiskLevel.INCONCLUSIVE,
                fraud_type="Análisis no concluyente",
                summary="El motor de análisis no pudo estructurar una evaluación confiable para este caso.",
                evidence=technical_signals or [],
                recommendations=[
                    "No hagas clic en enlaces ni compartas códigos recibidos.",
                    "Verifica directamente por los canales oficiales de la entidad.",
                ],
                official_sources=[],
                limitations=[
                    "La respuesta del modelo no cumplió el esquema estricto de validación.",
                    "Este sistema no certifica operaciones bancarias.",
                ],
                payment_verified=None,
            )

        logger.info("Análisis completado (model=%s, risk=%s, latency_ms=%s)", used_model, result.risk_level.value, latency_ms)
        return result
