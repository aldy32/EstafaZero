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
    text: str = Field(..., min_length=5, max_length=4000)
    channel: Optional[str] = Field(default="unknown", max_length=50)


class UrlAnalysisRequest(BaseModel):
    url: str = Field(..., min_length=4, max_length=2048)
    context: Optional[str] = Field(default=None, max_length=1000)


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


class UrlVerificationResult(BaseModel):
    normalized_url: str
    domain: str
    webrisk_checked: bool
    webrisk_threats: list[str] = Field(default_factory=list)
    heuristic_flags: list[str] = Field(default_factory=list)
    detected_brands: list[str] = Field(default_factory=list)
    verification_note: str


class MultimodalExtractionResult(BaseModel):
    content_type_detected: str = "unknown"
    extracted_text: str = ""
    visual_anomalies: list[str] = Field(default_factory=list)
    extracted_urls: list[str] = Field(default_factory=list)
    mentioned_entities: list[str] = Field(default_factory=list)
