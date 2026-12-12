from fastapi import APIRouter, HTTPException, status

from app.core.config import settings
from app.models.schemas import FraudAnalysisResponse, TextAnalysisRequest
from app.services.gemma_service import GemmaService, GemmaServiceError

router = APIRouter()


@router.get("/", tags=["System"])
async def root() -> dict:
    return {
        "service": settings.app_name,
        "status": "running",
        "docs": "/docs",
        "health": "/health",
    }


@router.get("/health", tags=["System"])
async def health_check() -> dict:
    return {
        "status": "ok",
        "service": settings.app_name,
        "environment": settings.app_env,
        "provider": "vertex_ai" if settings.use_vertex_ai else "ai_studio",
        "project": settings.gcp_project_id,
        "model": settings.gemma_model_id,
    }


@router.post(
    "/api/v1/analyze/text",
    response_model=FraudAnalysisResponse,
    tags=["Analysis"],
)
async def analyze_text_endpoint(payload: TextAnalysisRequest) -> FraudAnalysisResponse:
    try:
        service = GemmaService()
        return await service.analyze_text(text=payload.text, channel=payload.channel or "unknown")
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    except GemmaServiceError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(exc),
        ) from exc
