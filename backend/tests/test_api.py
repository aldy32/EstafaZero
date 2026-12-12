import io
from PIL import Image
from fastapi.testclient import TestClient
from app.main import app
from app.models.schemas import FraudAnalysisResponse, RiskLevel
from app.services.risk_service import RiskService

client = TestClient(app)
def _mock_res(risk: RiskLevel = RiskLevel.CRITICAL) -> FraudAnalysisResponse:
    return FraudAnalysisResponse(
        risk_level=risk, fraud_type="Phishing", summary="Alerta de prueba.",
        evidence=["Dominio sospechoso"], recommendations=["No ingresar datos"],
        official_sources=[], limitations=["No certifica pagos"], payment_verified=None,
    )

def test_health_and_text(monkeypatch):
    assert client.get("/health").status_code == 200
    async def fake_text(self, text: str, channel: str = "unknown"):
        return _mock_res(RiskLevel.HIGH)
    monkeypatch.setattr(RiskService, "analyze_text", fake_text)
    r = client.post("/api/v1/analyze/text", json={"text": "Bono Yape http://falso.xyz", "channel": "sms"})
    assert r.status_code == 200 and r.json()["payment_verified"] is None
def test_url_and_image(monkeypatch):
    async def fake_url(self, raw_url: str, context=None):
        return _mock_res(RiskLevel.CRITICAL)
    async def fake_img(self, image_bytes: bytes, mime_type: str, user_note=None):
        return _mock_res(RiskLevel.HIGH)
    monkeypatch.setattr(RiskService, "analyze_url", fake_url)
    monkeypatch.setattr(RiskService, "analyze_image", fake_img)
    r1 = client.post("/api/v1/analyze/url", json={"url": "http://yape-bono.xyz"})
    assert r1.status_code == 200 and r1.json()["risk_level"] == "CRITICAL"
    buf = io.BytesIO(); Image.new("RGB", (64, 64), (116, 35, 132)).save(buf, format="PNG"); buf.seek(0)
    r2 = client.post("/api/v1/analyze/image", files={"file": ("cap.png", buf, "image/png")})
    assert r2.status_code == 200 and r2.json()["payment_verified"] is None
