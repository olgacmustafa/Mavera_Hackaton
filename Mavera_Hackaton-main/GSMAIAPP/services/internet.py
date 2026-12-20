from __future__ import annotations

import uuid

import httpx

from config import Settings


class InternetService:
    def __init__(self, settings: Settings):
        self.settings = settings

    def update_settings(self, settings: Settings) -> None:
        self.settings = settings

    def health(self) -> bool:
        response = httpx.get(f"{self.settings.api_url}/health", timeout=self.settings.request_timeout)
        response.raise_for_status()
        return response.json().get("status") == "ok"

    def chat(self, message: str) -> tuple[str, str]:
        request_id = str(uuid.uuid4())
        response = httpx.post(
            f"{self.settings.api_url}/chat",
            headers={"X-API-Key": self.settings.api_key, "Content-Type": "application/json"},
            json={"phone_number": self.settings.phone_number, "message": message, "request_id": request_id},
            timeout=self.settings.request_timeout,
        )
        if response.status_code == 404:
            raise RuntimeError("Merkezi backend /chat endpoint'ini henüz sunmuyor.")
        response.raise_for_status()
        payload = response.json()
        answer = payload.get("answer")
        if not isinstance(answer, str) or not answer.strip():
            raise RuntimeError("Backend geçerli bir cevap döndürmedi.")
        return answer.strip(), str(payload.get("transport", "internet"))
