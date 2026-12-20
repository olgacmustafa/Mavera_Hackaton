from __future__ import annotations

from dataclasses import dataclass
from typing import Callable

from services.gsm import GsmService
from services.internet import InternetService


@dataclass
class DeliveryResult:
    answer: str
    transport: str
    queued: bool = False


class LegacyConnectionManager:
    def __init__(self, internet: InternetService, gsm: GsmService, database):
        self.internet = internet
        self.gsm = gsm
        self.database = database

    def update_settings(self, settings) -> None:
        self.internet.update_settings(settings)
        self.gsm.update_settings(settings)

    def send(self, message: str) -> DeliveryResult:
        try:
            answer, transport = self.internet.chat(message)
            return DeliveryResult(answer, transport)
        except Exception as internet_error:
            try:
                answer, transport = self.gsm.send(message)
                return DeliveryResult(answer, transport)
            except Exception as gsm_error:
                request_id = self._queue(message)
                detail = str(internet_error) if "endpoint" in str(internet_error).lower() else "İnternet ve GSM bağlantısı kullanılamıyor."
                return DeliveryResult(f"{detail}\n\nMesajın yerel kuyruğa alındı. Bağlantı gelince tekrar deneyebilirsin.", "offline", True)

    def _queue(self, message: str) -> str:
        import uuid

        request_id = str(uuid.uuid4())
        self.database.queue_message(request_id, message)
        return request_id
@dataclass
class DeliveryResult:
    answer: str | None
    transport: str
    queued: bool = False
    waiting_for_sms: bool = False
    error: str | None = None


class ConnectionManager:
    def __init__(self, internet: InternetService, gsm: GsmService, database):
        self.internet = internet
        self.gsm = gsm
        self.database = database
        self.settings = internet.settings
        self._gsm_callback: Callable[[str, str], None] | None = None

    def update_settings(self, settings) -> None:
        self.settings = settings
        self.internet.update_settings(settings)
        self.gsm.update_settings(settings)

    def set_gsm_callback(self, callback: Callable[[str, str], None] | None) -> None:
        self._gsm_callback = callback

    def send(self, message: str) -> DeliveryResult:
        mode = self.settings.connection_mode.strip().lower()
        if mode in {"sadece gsm", "gsm", "only gsm"}:
            return self._send_gsm(message)
        if mode in {"sadece internet", "internet", "only internet"}:
            return self._send_internet(message)
        try:
            if self.internet.health():
                return self._send_internet(message)
        except Exception:
            pass
        return self._send_gsm(message)

    def _send_internet(self, message: str) -> DeliveryResult:
        try:
            answer, transport = self.internet.chat(message)
            return DeliveryResult(answer, transport)
        except Exception:
            return DeliveryResult(None, "internet", error="İnternet isteği başarısız oldu: bağlantı veya sunucu hatası.")

    def _send_gsm(self, message: str) -> DeliveryResult:
        try:
            answer, transport = self.gsm.send(message)
            self.database.set_pending_gsm(message)
            return DeliveryResult(answer, transport, waiting_for_sms=True)
        except Exception:
            return DeliveryResult(None, "gsm", error="GSM mesajı gönderilemedi. SMSGate ayarlarını ve bağlantıyı kontrol edin.")

    def handle_sms_event(self, event: dict) -> dict:
        if event.get("event") != "sms:received":
            return {"status": "ignored"}
        payload = event.get("payload") or {}
        event_id = str(event.get("id") or payload.get("messageId") or "")
        if not event_id or not self.database.claim_webhook(event_id):
            return {"status": "duplicate"}
        if str(payload.get("sender") or "") != self.settings.central_phone_number:
            return {"status": "ignored_sender"}
        answer = str(payload.get("message") or "").strip()
        question = self.database.pending_gsm()
        if not answer or not question:
            return {"status": "ignored_no_pending_question"}
        self.database.add_message("assistant", answer, "gsm")
        self.database.clear_pending_gsm()
        if self._gsm_callback is not None:
            self._gsm_callback(answer, question)
        return {"status": "processed"}

    def check_status(self) -> str:
        try:
            if self.internet.health():
                return "internet"
        except Exception:
            pass
        return "gsm" if self.gsm.configured else "offline"
