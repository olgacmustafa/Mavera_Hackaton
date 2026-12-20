from fastapi.testclient import TestClient

from app.main import app, db, settings


def test_health_endpoint() -> None:
    with TestClient(app) as client:
        response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_webhook_rejects_missing_secret() -> None:
    original = settings.webhook_secret
    object.__setattr__(settings, "webhook_secret", "test-secret")
    try:
        with TestClient(app) as client:
            response = client.post(
                "/webhooks/sms",
                json={"id": "evt-1", "event": "sms:received", "payload": {"sender": "+905551112233", "message": "2+2 kaç?"}},
            )
        assert response.status_code == 401
    finally:
        object.__setattr__(settings, "webhook_secret", original)


def test_duplicate_event_is_ignored() -> None:
    original_secret = settings.webhook_secret
    original_path = db.path
    object.__setattr__(settings, "webhook_secret", "test-secret")
    # The app database is initialized by startup; use an isolated test event ID and no credentials.
    try:
        with TestClient(app) as client:
            payload = {"id": "evt-duplicate", "event": "sms:sent", "payload": {"sender": "+905551112233", "message": "ignored"}}
            first = client.post("/webhooks/sms", json=payload, headers={"X-EsiAI-Webhook-Secret": "test-secret"})
            second = client.post("/webhooks/sms", json=payload, headers={"X-EsiAI-Webhook-Secret": "test-secret"})
        assert first.json() == {"status": "ignored"}
        assert second.json() == {"status": "ignored"}
    finally:
        object.__setattr__(settings, "webhook_secret", original_secret)
        db.path = original_path

