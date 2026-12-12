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

        technical_signals: list[str] = [
            f"Tipo visual identificado por módulo multimodal: {extraction.content_type_detected}",
            *[f"Observación visual: {obs}" for obs in extraction.visual_anomalies],
        ]

        confirmed_webrisk_threat = False
        detected_brands = list(extraction.mentioned_entities)
        urls_to_check = list(extraction.extracted_urls)
        for u in self._verifier.extract_urls_from_text(extraction.extracted_text):
            if u not in urls_to_check:
                urls_to_check.append(u)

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
        if user_note:
            untrusted_content += f"\n\nNota adicional del usuario:\n{user_note}"

        result = await self._gemma.reason_over_evidence(
            source_modality=f"image ({extraction.content_type_detected})",
            untrusted_content=untrusted_content,
            technical_signals=technical_signals,
        )

        if confirmed_webrisk_threat:
            result.risk_level = self._ensure_minimum_risk(result.risk_level, RiskLevel.CRITICAL)

        receipt_limitation = (
            "Este análisis evalúa señales visuales y textuales; no consulta saldos ni valida operaciones en bancos o billeteras."
        )
        if receipt_limitation not in result.limitations:
            result.limitations.append(receipt_limitation)

        mentioned = detected_brands + [result.fraud_type, result.summary]
        is_high = result.risk_level in (RiskLevel.HIGH, RiskLevel.CRITICAL)
        result.official_sources = self._verifier.get_official_sources(mentioned, high_risk=is_high)
        result.payment_verified = None
        return result
