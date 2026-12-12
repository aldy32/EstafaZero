from fastapi import APIRouter

from app.services.firestore_service import FirestoreStatisticsService

router = APIRouter(prefix="/api/v1", tags=["statistics"])
stats_service = FirestoreStatisticsService()


@router.get("/statistics")
def get_statistics() -> dict:
    data = stats_service.get_analysis_statistics()
    return {
        "total_analyses": data["total_analyses"],
        "risk_distribution": data["risk_distribution"],
        "analysis_types": data["analysis_types"],
    }
