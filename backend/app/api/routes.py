from typing import Optional

from fastapi import APIRouter, File, Form, HTTPException, UploadFile, status

from app.core.config import settings
from app.models.schemas import FraudAnalysisResponse, TextAnalysisRequest, UrlAnalysisRequest
from app.services.gemma_service import GemmaServiceError
from app.services.multimodal_service import MultimodalServiceError
from app.services.risk_service import RiskService

router = APIRouter()

ALLOWED_IMAGE_MIME_TYPES = {"image/jpeg", "image/png", "image/webp"}


def _has_valid_image_header(data: bytes, mime_type: str) -> bool:
    if mime_type == "image/jpeg":
        return data.startswith(b"\xff\xd8\xff")
    if mime_type == "image/png":
        return data.startswith(b"\x89PNG\r\n\x1a\n")
    if mime_type == "image/webp":
        return len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    return False


@router.get("/", tags=["System"])
async def root() -> dict:
    return {"service": settings.app_name, "status": "running", "docs": "/docs", "health": "/health"}


@router.get("/health", tags=["System"])
async def health_check() -> dict:
    return {
        "status": "ok",
        "service": settings.app_name,
        "environment": settings.app_env,
        "provider": "vertex_ai" if settings.use_vertex_ai else "ai_studio",
        "project": settings.gcp_project_id,
        "reasoning_model": settings.gemma_model_id,
        "fallback_model": settings.gemma_fallback_model_id,
        "multimodal_model": settings.gemini_multimodal_model_id,
    }


@router.post("/api/v1/analyze/text", response_model=FraudAnalysisResponse, tags=["Analysis"])
async def analyze_text_endpoint(payload: TextAnalysisRequest) -> FraudAnalysisResponse:
    try:
        return await RiskService().analyze_text(text=payload.text, channel=payload.channel or "unknown")
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc
    except GemmaServiceError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc)) from exc


@router.post("/api/v1/analyze/url", response_model=FraudAnalysisResponse, tags=["Analysis"])
async def analyze_url_endpoint(payload: UrlAnalysisRequest) -> FraudAnalysisResponse:
    try:
        return await RiskService().analyze_url(raw_url=payload.url, context=payload.context)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc
    except GemmaServiceError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc)) from exc


@router.post("/api/v1/analyze/image", response_model=FraudAnalysisResponse, tags=["Analysis"])
async def analyze_image_endpoint(
    file: UploadFile = File(...),
    note: Optional[str] = Form(default=None, max_length=1000),
) -> FraudAnalysisResponse:
    content_type = (file.content_type or "").lower()
    if content_type not in ALLOWED_IMAGE_MIME_TYPES:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Formato no soportado. Sube una imagen JPEG, PNG o WEBP.",
        )

    image_bytes = await file.read(settings.max_image_size_bytes + 1)
    await file.close()

    if not image_bytes:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="El archivo de imagen está vacío.")
    if len(image_bytes) > settings.max_image_size_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="La imagen supera el límite máximo permitido de 5 MB.",
        )
    if not _has_valid_image_header(image_bytes, content_type):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El contenido binario del archivo no corresponde a una imagen válida.",
        )

    try:
        return await RiskService().analyze_image(image_bytes=image_bytes, mime_type=content_type, user_note=note)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc
    except (MultimodalServiceError, GemmaServiceError) as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc)) from exc
