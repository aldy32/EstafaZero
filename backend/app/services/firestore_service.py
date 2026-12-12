import logging
from typing import Any

from google.cloud import firestore

logger = logging.getLogger("estafazero.firestore_stats")

COLLECTION_NAME = "analyses"
DEFAULT_PROJECT_ID = "estafazero-devfest-2026"
RISK_LEVELS = ("LOW", "MEDIUM", "HIGH", "CRITICAL", "INCONCLUSIVE")


class FirestoreStatisticsService:
    def __init__(self, project_id: str | None = None) -> None:
        self._project_id = project_id or DEFAULT_PROJECT_ID
        self._client: firestore.Client | None = None

    def _get_client(self) -> firestore.Client | None:
        if self._client is None:
            try:
                self._client = firestore.Client(project=self._project_id)
            except Exception as exc:
                logger.warning("Firestore no disponible: %s", type(exc).__name__)
                return None
        return self._client

    def save_analysis(
        self,
        analysis_type: str,
        risk_level: str,
        fraud_category: str,
        processing_time_ms: int,
    ) -> str | None:
        """Registra únicamente métricas anónimas; no rompe el análisis si falla."""
        db = self._get_client()
        if db is None:
            return None
        try:
            doc_ref = db.collection(COLLECTION_NAME).document()
            doc_ref.set(
                {
                    "analysis_type": str(analysis_type),
                    "risk_level": str(risk_level).upper(),
                    "fraud_category": str(fraud_category),
                    "processing_time_ms": int(processing_time_ms),
                    "created_at": firestore.SERVER_TIMESTAMP,
                }
            )
            return doc_ref.id
        except Exception as exc:
            logger.warning("Error al guardar análisis en Firestore: %s", type(exc).__name__)
            return None

    def _fetch_docs(self) -> list[dict[str, Any]]:
        db = self._get_client()
        if db is None:
            return []
        try:
            return [doc.to_dict() or {} for doc in db.collection(COLLECTION_NAME).stream()]
        except Exception as exc:
            logger.warning("Error al leer colección %s: %s", COLLECTION_NAME, type(exc).__name__)
            return []

    def get_total_analyses(self) -> int:
        return len(self._fetch_docs())

    def get_risk_distribution(self) -> dict[str, int]:
        counts = {level: 0 for level in RISK_LEVELS}
        for item in self._fetch_docs():
            level = str(item.get("risk_level") or "INCONCLUSIVE").upper()
            if level in counts:
                counts[level] += 1
            else:
                counts["INCONCLUSIVE"] += 1
        return counts

    def get_fraud_statistics(self) -> dict[str, int]:
        stats: dict[str, int] = {}
        for item in self._fetch_docs():
            cat = str(item.get("fraud_category") or "unknown")
            stats[cat] = stats.get(cat, 0) + 1
        return stats

    def get_analysis_statistics(self) -> dict[str, Any]:
        docs = self._fetch_docs()
        risk_dist = {level: 0 for level in RISK_LEVELS}
        analysis_types: dict[str, int] = {}
        fraud_categories: dict[str, int] = {}

        for item in docs:
            level = str(item.get("risk_level") or "INCONCLUSIVE").upper()
            if level in risk_dist:
                risk_dist[level] += 1
            else:
                risk_dist["INCONCLUSIVE"] += 1

            a_type = str(item.get("analysis_type") or "other").lower()
            analysis_types[a_type] = analysis_types.get(a_type, 0) + 1

            f_cat = str(item.get("fraud_category") or "unknown")
            fraud_categories[f_cat] = fraud_categories.get(f_cat, 0) + 1

        return {
            "total_analyses": len(docs),
            "risk_distribution": risk_dist,
            "analysis_types": analysis_types,
            "fraud_categories": fraud_categories,
        }
