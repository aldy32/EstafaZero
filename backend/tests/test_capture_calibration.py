from unittest import IsolatedAsyncioTestCase
from unittest.mock import AsyncMock, Mock

from app.models.schemas import FraudAnalysisResponse, MultimodalExtractionResult, RiskLevel
from app.services.risk_service import RiskService
from app.services.verification_service import VerificationService


class CaptureTests(IsolatedAsyncioTestCase):
    def setUp(self):
        self.service = RiskService.__new__(RiskService)
        self.service._verifier = VerificationService()
        self.check = Mock(return_value=[])
        self.service._verifier._query_webrisk_sync = self.check
        self.service._gemma = AsyncMock()
        self.service._multimodal = AsyncMock()

    async def analyze(self, text, level="LOW", evidence=None, urls=None, notes=None):
        self.service._multimodal.extract_from_image.return_value = MultimodalExtractionResult(
            content_type_detected="web" if urls else "receipt",
            visual_anomalies=notes or [], extracted_text=text, extracted_urls=urls or [],
        )
        self.service._gemma.reason_over_evidence.return_value = FraudAnalysisResponse(
            risk_level=level, evidence=evidence or [], fraud_type="test", summary="test"
        )
        return await self.service.analyze_image(b"test", "image/png")

    async def test_receipt(self):
        result = await self.analyze("Yape S/ 15.00 Código de seguridad 123")
        self.assertEqual(result.risk_level, RiskLevel.INCONCLUSIVE)
        self.assertIsNone(result.payment_verified)

    async def test_offer(self):
        result = await self.analyze("Se vende yape falso interesados hablar al wsp")
        self.assertEqual(result.risk_level, RiskLevel.HIGH)

    async def test_warning(self):
        result = await self.analyze("Cuidado: se vende yape falso interesados hablar al wsp")
        self.assertNotEqual(result.risk_level, RiskLevel.HIGH)

    async def test_amount_review(self):
        for text in ["Yapeaste", "Plin transferencia"]:
            result = await self.analyze(text, notes=["MONTO: bloques claros detrás de cifras"])
            self.assertEqual(result.risk_level, RiskLevel.MEDIUM)
            self.assertIsNone(result.payment_verified)

    async def test_empty(self):
        self.assertEqual((await self.analyze(" ")).risk_level, RiskLevel.INCONCLUSIVE)
        self.service._gemma.reason_over_evidence.assert_not_called()

    async def test_no_evidence(self):
        self.assertEqual((await self.analyze("Yape S/ 15", "HIGH")).risk_level, RiskLevel.INCONCLUSIVE)

    async def test_explicit_request(self):
        result = await self.analyze("Envíame tu token", "HIGH", ["Envíame tu token"])
        self.assertEqual(result.risk_level, RiskLevel.HIGH)

    async def test_domain(self):
        verifier = self.service._verifier
        for url in ["www.yape.com.pe", "https://www.yape.com.pe"]:
            self.assertFalse((await verifier.verify_url(url)).heuristic_flags)
        self.assertTrue((await verifier.verify_url("http://www.yape.com.pe")).heuristic_flags)
        self.assertTrue((await verifier.verify_url("https://a.b.example.com.pe")).heuristic_flags)

    async def test_threat(self):
        self.check.return_value = ["SOCIAL_ENGINEERING"]
        url = "https://example.test"
        result = await self.analyze(url, urls=[url])
        self.assertEqual(result.risk_level, RiskLevel.CRITICAL)
        self.assertIn("SOCIAL_ENGINEERING", result.evidence[0])
