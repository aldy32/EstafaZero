import re

from app.models.schemas import FraudAnalysisResponse, RiskLevel
from app.services.gemma_service import GemmaService
from app.services.multimodal_service import MultimodalExtractorService
from app.services.verification_service import VerificationService


class RiskService:
    def __init__(self) -> None:
        self._gemma = GemmaService()
        self._verifier = VerificationService()
        self._multimodal = MultimodalExtractorService()

    @staticmethod
    def _ensure_minimum_risk(current: RiskLevel, minimum: RiskLevel) -> RiskLevel:
        order = {
            RiskLevel.LOW: 1,
            RiskLevel.INCONCLUSIVE: 2,
            RiskLevel.MEDIUM: 3,
            RiskLevel.HIGH: 4,
            RiskLevel.CRITICAL: 5,
        }
        return minimum if order[current] < order[minimum] else current

    async def analyze_text(self, text: str, channel: str = "unknown") -> FraudAnalysisResponse:
        technical_signals: list[str] = []
        detected_brands: list[str] = []
        embedded_urls = self._verifier.extract_urls_from_text(text)
        confirmed_webrisk_threat = False

        for url in embedded_urls:
            url_res = await self._verifier.verify_url(url)
            detected_brands.extend(url_res.detected_brands)
            technical_signals.append(f"URL detectada ({url_res.domain}): {url_res.verification_note}")
            if url_res.webrisk_threats:
                confirmed_webrisk_threat = True
                technical_signals.append(
                    f"ALERTA GOOGLE WEB RISK en {url_res.domain}: {', '.join(url_res.webrisk_threats)}"
                )
            for flag in url_res.heuristic_flags:
                technical_signals.append(f"Señal estructural en enlace ({url_res.domain}): {flag}")

        result = await self._gemma.reason_over_evidence(
            source_modality=f"text ({channel})",
            untrusted_content=text,
            technical_signals=technical_signals,
        )

        if confirmed_webrisk_threat:
            result.risk_level = self._ensure_minimum_risk(result.risk_level, RiskLevel.CRITICAL)

        mentioned = detected_brands + [result.fraud_type, result.summary]
        is_high = result.risk_level in (RiskLevel.HIGH, RiskLevel.CRITICAL)
        result.official_sources = self._verifier.get_official_sources(mentioned, high_risk=is_high)
        result.payment_verified = None
        return result

    async def analyze_url(self, raw_url: str, context: str | None = None) -> FraudAnalysisResponse:
        url_res = await self._verifier.verify_url(raw_url)
        technical_signals = [
            f"Dominio analizado: {url_res.domain}",
            url_res.verification_note,
            *[f"Señal estructural: {flag}" for flag in url_res.heuristic_flags],
        ]

        untrusted = f"URL reportada: {url_res.normalized_url}"
        if context:
            untrusted += f"\nContexto reportado por el usuario: {context}"

        result = await self._gemma.reason_over_evidence(
            source_modality="url",
            untrusted_content=untrusted,
            technical_signals=technical_signals,
        )

        if url_res.webrisk_threats:
            result.risk_level = self._ensure_minimum_risk(result.risk_level, RiskLevel.CRITICAL)
        elif len(url_res.heuristic_flags) >= 2:
            result.risk_level = self._ensure_minimum_risk(result.risk_level, RiskLevel.HIGH)

        if not url_res.webrisk_threats:
            limitation_msg = "La ausencia de coincidencias en Google Web Risk no garantiza que el enlace sea seguro."
            if limitation_msg not in result.limitations:
                result.limitations.append(limitation_msg)

        mentioned = url_res.detected_brands + [result.fraud_type, result.summary]
        is_high = result.risk_level in (RiskLevel.HIGH, RiskLevel.CRITICAL)
        result.official_sources = self._verifier.get_official_sources(mentioned, high_risk=is_high)
        result.payment_verified = None
        return result

    async def analyze_image(
        self,
        image_bytes: bytes,
        mime_type: str,
        user_note: str | None = None,
    ) -> FraudAnalysisResponse:
        extraction = await self._multimodal.extract_from_image(
            image_bytes=image_bytes,
            mime_type=mime_type,
            user_note=user_note,
        )

        kind = extraction.content_type_detected
        if kind not in {"receipt", "web", "chat"}:
            kind = "other"
        technical_signals: list[str] = []
        confirmed_webrisk_threat = False
        detected_brands = list(extraction.mentioned_entities)
        urls_to_check = [
            url for url in extraction.extracted_urls
            if url and url in extraction.extracted_text
        ]
        for u in self._verifier.extract_urls_from_text(extraction.extracted_text):
            if u not in urls_to_check:
                urls_to_check.append(u)

        urls_to_check = [
            u for u in urls_to_check if "…" not in u and "..." not in u
        ]
        if not extraction.extracted_text.strip():
            return FraudAnalysisResponse(
                risk_level=RiskLevel.INCONCLUSIVE,
                fraud_type="Lectura insuficiente",
                summary="No se pudo leer la captura con suficiente claridad.",
                recommendations=["Sube una captura más clara o pega el mensaje o enlace completo."],
            )

        for url in urls_to_check[:5]:
            url_res = await self._verifier.verify_url(url)
            detected_brands.extend(url_res.detected_brands)
            technical_signals.append(f"URL extraída de imagen ({url_res.domain}): {url_res.verification_note}")
            if url_res.webrisk_threats:
                confirmed_webrisk_threat = True
                technical_signals.append(
                    f"ALERTA GOOGLE WEB RISK en {url_res.domain}: {', '.join(url_res.webrisk_threats)}"
                )
            for flag in url_res.heuristic_flags:
                technical_signals.append(f"Señal estructural en enlace ({url_res.domain}): {flag}")

        untrusted_content = f"Texto extraído de la captura:\n{extraction.extracted_text}"
        if extraction.visual_anomalies:
            untrusted_content += "\nObservaciones visuales sin confirmar: " + str(extraction.visual_anomalies)
        if user_note:
            untrusted_content += f"\n\nNota adicional del usuario:\n{user_note}"

        result = await self._gemma.reason_over_evidence(
            source_modality=f"image ({kind})",
            untrusted_content=untrusted_content,
            technical_signals=technical_signals,
        )

        if confirmed_webrisk_threat:
            result.risk_level = RiskLevel.CRITICAL
            result.summary = "Google Web Risk reportó una amenaza en un enlace leído en la captura."
            result.fraud_type = "Alerta de enlace"
            result.evidence = [s for s in technical_signals if s.startswith("ALERTA GOOGLE")]
            result.recommendations = ["Evita abrir el enlace. Consulta directamente el canal oficial."]
        elif result.risk_level in (RiskLevel.MEDIUM, RiskLevel.HIGH, RiskLevel.CRITICAL) and not any(
            item.strip() for item in result.evidence
        ):
            result = FraudAnalysisResponse(
                risk_level=RiskLevel.INCONCLUSIVE,
                fraud_type="Evidencia insuficiente",
                summary="El análisis no aportó evidencia específica para clasificar la captura.",
                recommendations=["Verifica la información por un canal independiente."],
            )

        text = " ".join(extraction.extracted_text.lower().split())
        sale = re.search(r"\b(?:se vende|vendo|vendemos) (?:un )?(?:yape|plin) falso\b", text)
        contact = re.search(r"\b(?:interesados|escr[ií]beme|cont[aá]ctame|hablar al)\b", text)
        warning = re.search(r"\b(?:alerta|denuncia|cuidado|evita|advertencia|no compres|noticia)\b", text)
        amount_notes = [v[6:].strip() for v in extraction.visual_anomalies
                        if v.upper().startswith("MONTO:") and v[6:].strip()]
        receipt = kind == "receipt" or "yapeaste" in text or (
            "plin" in text and "operaci" in text and "transferencia" in text
        )
        if result.risk_level not in (RiskLevel.HIGH, RiskLevel.CRITICAL):
            if sale and contact and not warning:
                result = FraudAnalysisResponse(
                    risk_level=RiskLevel.HIGH,
                    fraud_type="Posible oferta de comprobantes falsos",
                    summary="El anuncio ofrece comprobantes falsos e invita a contactar al vendedor.",
                    evidence=[sale.group(), contact.group()],
                    recommendations=["Evita contactar al vendedor. Reporta el anuncio en la plataforma."],
                )
            elif receipt and amount_notes:
                if result.risk_level != RiskLevel.MEDIUM:
                    result = FraudAnalysisResponse(
                        risk_level=RiskLevel.MEDIUM,
                        fraud_type="Revisar el monto",
                        summary="Se observa un cambio de fondo detrás del monto. Por sí solo no demuestra edición.",
                        recommendations=["Compara el monto con el abono en tus movimientos."],
                    )
                result.evidence.extend(amount_notes)
            elif receipt and result.risk_level == RiskLevel.LOW:
                result = FraudAnalysisResponse(
                    risk_level=RiskLevel.INCONCLUSIVE,
                    fraud_type="Abono sin confirmar",
                    summary="No se identificaron anomalías claras. La imagen no permite confirmar el pago.",
                    recommendations=["Comprueba en tus movimientos que recibiste el monto esperado."],
                )
        if receipt:
            result.limitations.append("Una captura no confirma el abono. Revisa tus movimientos en la app.")
        if urls_to_check or kind == "web":
            result.limitations.append("El texto visible puede diferir del destino real. Pega el enlace completo para analizarlo.")

        mentioned = detected_brands + [result.fraud_type, result.summary]
        is_high = result.risk_level in (RiskLevel.HIGH, RiskLevel.CRITICAL)
        result.official_sources = self._verifier.get_official_sources(mentioned, high_risk=is_high)
        result.payment_verified = None
        return result
