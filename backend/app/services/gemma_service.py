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
    """Error controlado en la comunicación o parseo con Gemma."""


class GemmaService:
    def __init__(self) -> None:
        if settings.use_vertex_ai:
            self._client = genai.Client(
                vertexai=True,
                project=settings.gcp_project_id,
                location=settings.gcp_location,
            )
        else:
            if not settings.gemini_api_key:
                raise ValueError("GEMINI_API_KEY no está configurada en el entorno.")
            self._client = genai.Client(api_key=settings.gemini_api_key)

        self._system_prompt = PROMPT_PATH.read_text(encoding="utf-8")

    @staticmethod
    def _extract_json_object(raw_text: str) -> dict:
        cleaned = raw_text.strip()
        fence_match = re.search(r"```(?:json)?\s*(\{.*\})\s*```", cleaned, flags=re.DOTALL)
        if fence_match:
            cleaned = fence_match.group(1)
        return json.loads(cleaned)

    async def analyze_text(self, text: str, channel: str = "unknown") -> FraudAnalysisResponse:
        start_time = time.perf_counter()

        untrusted_payload = (
            f"Canal reportado: {channel}\n"
            f"<untrusted_input>\n{text}\n</untrusted_input>"
        )

        config = types.GenerateContentConfig(
            system_instruction=self._system_prompt,
            temperature=0.2,
            max_output_tokens=1024,
            response_mime_type="application/json",
        )

        try:
            response = await self._client.aio.models.generate_content(
                model=settings.gemma_model_id,
                contents=untrusted_payload,
                config=config,
            )
        except APIError as exc:
            logger.error("Error de API al invocar Gemma (code=%s)", getattr(exc, "code", "unknown"))
            raise GemmaServiceError(f"Error del proveedor de IA: {exc.message}") from exc
        except Exception as exc:
            logger.exception("Fallo inesperado al invocar Gemma")
            raise GemmaServiceError("No se pudo completar el análisis con Gemma.") from exc

        raw_output = response.text or ""
        latency_ms = round((time.perf_counter() - start_time) * 1000, 2)

        try:
            parsed_data = self._extract_json_object(raw_output)
            parsed_data["payment_verified"] = None
            result = FraudAnalysisResponse.model_validate(parsed_data)
        except (json.JSONDecodeError, ValidationError):
            logger.warning(
                "Salida no estructurada de Gemma (model=%s, latency_ms=%s)",
                settings.gemma_model_id,
                latency_ms,
            )
            return FraudAnalysisResponse(
                risk_level=RiskLevel.INCONCLUSIVE,
                fraud_type="Análisis no concluyente",
                summary="El motor de análisis no pudo estructurar una evaluación confiable para este mensaje.",
                evidence=[],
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

        logger.info(
            "Análisis completado (model=%s, chars=%d, risk=%s, latency_ms=%s)",
            settings.gemma_model_id,
            len(text),
            result.risk_level.value,
            latency_ms,
        )
        return result
