from enum import Enum
from typing import Optional
from pydantic import BaseModel, Field


class RiskLevel(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"
    INCONCLUSIVE = "INCONCLUSIVE"


class TextAnalysisRequest(BaseModel):
    text: str = Field(
        ...,
        min_length=5,
        max_length=4000,
        description="Contenido textual sospechoso (SMS, WhatsApp, correo o texto extraído).",
    )
    channel: Optional[str] = Field(
        default="unknown",
        max_length=50,
        description="Canal de origen reportado: whatsapp, sms, email, web, unknown.",
    )


class OfficialSource(BaseModel):
    entity: str
    url: str
    note: str


class FraudAnalysisResponse(BaseModel):
    risk_level: RiskLevel
    fraud_type: str
    summary: str
    evidence: list[str] = Field(default_factory=list)
    recommendations: list[str] = Field(default_factory=list)
    official_sources: list[OfficialSource] = Field(default_factory=list)
    limitations: list[str] = Field(default_factory=list)
    payment_verified: Optional[bool] = None
