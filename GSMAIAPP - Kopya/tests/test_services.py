from pathlib import Path
import socket

import httpx

from config import Settings, apply_settings, save_settings
from services.connection import ConnectionManager
from services.database import ClientDatabase
from services.gsm import GsmService
from services.internet import InternetService
from services.sms_receiver import SmsReceiver


def test_database_persists_messages_and_scores(tmp_path: Path) -> None:
    database = ClientDatabase(tmp_path / "client.db")
    database.add_message("user", "Merhaba", "offline")
    database.add_message("assistant", "Merhaba!", "internet")
    database.save_quiz_result("Matematik", "Üslü Sayılar", 3, 4)

    assert [item["text"] for item in database.recent_messages()] == ["Merhaba", "Merhaba!"]
    assert database.subject_scores() == [{"subject": "Matematik", "correct": 3, "total": 4}]


def test_duplicate_queue_request_is_idempotent(tmp_path: Path) -> None:
    database = ClientDatabase(tmp_path / "client.db")
    database.queue_message("request-1", "Soru")
    database.queue_message("request-1", "Soru tekrar")

    with database.connect() as connection:
        assert connection.execute("SELECT COUNT(*) FROM pending_messages").fetchone()[0] == 1


def test_settings_are_applied_and_persisted(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setattr("config.ROOT_DIR", tmp_path)
    values = {
        "ESITAI_API_URL": "http://localhost:9000/",
        "ESITAI_API_KEY": "secret-value",
        "ESITAI_PHONE_NUMBER": "+905551112233",
        "ESITAI_CENTRAL_PHONE_NUMBER": "+905559998877",
        "ESITAI_STUDENT_NAME": "Ayşe",
        "ESITAI_GRADE_LEVEL": "9. sınıf",
        "ESITAI_GSM_BASE_URL": "http://192.168.1.5:8080/",
        "ESITAI_GSM_USERNAME": "student",
        "ESITAI_GSM_PASSWORD": "hidden",
        "ESITAI_DATABASE_PATH": "data/client.db",
        "ESITAI_REQUEST_TIMEOUT": "60",
        "ESITAI_LOCAL_WEBHOOK_IP": "10.41.244.206",
        "ESITAI_LOCAL_WEBHOOK_PORT": "8765",
        "ESITAI_CONNECTION_MODE": "Otomatik",
    }
    apply_settings(values)
    save_settings(values)

    content = (tmp_path / ".env").read_text(encoding="utf-8")
    assert "ESITAI_API_URL=http://localhost:9000/" in content
    assert "ESITAI_API_KEY=secret-value" in content
    assert "ESITAI_REQUEST_TIMEOUT=60" in content


def test_gsm_uses_central_phone_and_waits_for_real_webhook(tmp_path: Path, monkeypatch) -> None:
    settings = Settings(
        gsm_base_url="http://10.41.244.101:8080",
        gsm_username="user",
        gsm_password="password",
        phone_number="+905551112233",
        central_phone_number="+905559998877",
        connection_mode="Sadece GSM",
        database_path=tmp_path / "client.db",
    )
    database = ClientDatabase(settings.resolved_database_path())
    captured: dict = {}

    class Response:
        content = b"{}"

        def raise_for_status(self):
            return None

        def json(self):
            return {}

    def fake_post(url, **kwargs):
        captured["url"] = url
        captured.update(kwargs)
        return Response()

    monkeypatch.setattr("services.gsm.httpx.post", fake_post)
    connection = ConnectionManager(InternetService(settings), GsmService(settings), database)
    result = connection.send("Soru")

    assert result.waiting_for_sms is True
    assert captured["url"].endswith("/message")
    assert captured["json"]["phoneNumbers"] == ["+905559998877"]
    assert captured["json"]["simNumber"] == 1
    assert database.pending_gsm() == "Soru"

    received: list[str] = []
    connection.set_gsm_callback(lambda answer, _question: received.append(answer))
    event = {"id": "event-1", "event": "sms:received", "payload": {"sender": "+905559998877", "message": "Gerçek cevap"}}
    assert connection.handle_sms_event(event) == {"status": "processed"}
    assert connection.handle_sms_event(event) == {"status": "duplicate"}
    assert received == ["Gerçek cevap"]
    assert database.pending_gsm() is None


def test_local_sms_receiver_accepts_webhook(tmp_path: Path) -> None:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    settings = Settings(
        central_phone_number="+905559998877",
        local_webhook_ip="127.0.0.1",
        local_webhook_port=port,
        database_path=tmp_path / "client.db",
    )
    database = ClientDatabase(settings.resolved_database_path())
    connection = ConnectionManager(InternetService(settings), GsmService(settings), database)
    database.set_pending_gsm("Soru")
    receiver = SmsReceiver(settings, connection.handle_sms_event)
    receiver.start()
    try:
        response = httpx.post(
            receiver.webhook_url,
            json={"id": "http-event-1", "event": "sms:received", "payload": {"sender": "+905559998877", "message": "Cevap"}},
            timeout=3,
        )
        assert response.status_code == 202
        assert response.json() == {"status": "processed"}
        assert database.recent_messages()[-1]["text"] == "Cevap"
    finally:
        receiver.stop()
