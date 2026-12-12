from unittest.mock import MagicMock, patch

from app.services.firestore_service import FirestoreStatisticsService


def test_save_and_get_statistics_with_mock():
    fake_docs = [
        {"analysis_type": "image", "risk_level": "MEDIUM", "fraud_category": "receipt_manipulation", "processing_time_ms": 2350},
        {"analysis_type": "url", "risk_level": "HIGH", "fraud_category": "phishing", "processing_time_ms": 910},
        {"analysis_type": "text", "risk_level": "LOW", "fraud_category": "none", "processing_time_ms": 400},
    ]

    mock_doc_ref = MagicMock()
    mock_doc_ref.id = "doc_123"

    mock_collection = MagicMock()
    mock_collection.document.return_value = mock_doc_ref

    mock_stream_item = MagicMock()
    mock_stream_items = []
    for d in fake_docs:
        m = MagicMock()
        m.to_dict.return_value = d
        mock_stream_items.append(m)
    mock_collection.stream.return_value = mock_stream_items

    mock_db = MagicMock()
    mock_db.collection.return_value = mock_collection

    with patch("app.services.firestore_service.firestore.Client", return_value=mock_db):
        svc = FirestoreStatisticsService(project_id="estafazero-devfest-2026")
        doc_id = svc.save_analysis("image", "MEDIUM", "receipt_manipulation", 2350)
        assert doc_id == "doc_123"
        assert svc.get_total_analyses() == 3
        assert svc.get_risk_distribution()["MEDIUM"] == 1
        assert svc.get_fraud_statistics()["phishing"] == 1
        summary = svc.get_analysis_statistics()
        assert summary["total_analyses"] == 3
        assert summary["analysis_types"]["image"] == 1
