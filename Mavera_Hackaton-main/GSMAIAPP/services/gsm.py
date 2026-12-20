from __future__ import annotations

import httpx

from config import Settings


class GsmService:
    """Configurable GSM adapter; endpoint details must match the installed local server."""

    def __init__(self, settings: Settings):
        self.settings = settings

    def update_settings(self, settings: Settings) -> None:
        self.settings = settings

    @property
    def configured(self) -> bool:
        return bool(self.settings.gsm_base_url and self.settings.gsm_username and self.settings.gsm_password and self.settings.central_phone_number)

    def test_connection(self) -> bool:
        if not self.settings.gsm_base_url:
            raise RuntimeError("SMSGate Local Server URL yapılandırılmamış.")
        response = httpx.get(
            f"{self.settings.gsm_base_url}/inbox",
            params={"type": "SMS", "limit": 1},
            auth=(self.settings.gsm_username, self.settings.gsm_password),
            timeout=self.settings.request_timeout,
        )
        response.raise_for_status()
        return True

    def send(self, message: str) -> tuple[str, str]:
        if not self.configured:
            raise RuntimeError("Öğrenci telefonu GSM köprüsü yapılandırılmamış.")
        response = httpx.post(
            f"{self.settings.gsm_base_url}/message",
            json={"textMessage": {"text": message}, "phoneNumbers": [self.settings.central_phone_number], "simNumber": 1},
            auth=(self.settings.gsm_username, self.settings.gsm_password),
            timeout=self.settings.request_timeout,
        )
        response.raise_for_status()
        return "GSM üzerinden gönderildi, yapay zekâ cevabı bekleniyor...", "gsm"

    def register_webhook(self, webhook_url: str) -> dict:
        response = httpx.post(
            f"{self.settings.gsm_base_url}/webhooks",
            json={"id": "esitai-desktop-sms-receiver", "url": webhook_url, "event": "sms:received"},
            auth=(self.settings.gsm_username, self.settings.gsm_password),
            timeout=self.settings.request_timeout,
        )
        response.raise_for_status()
        return response.json() if response.content else {}
