import httpx

from .config import Settings


class SmsGateway:
    def __init__(self, settings: Settings):
        self.settings = settings

    async def send_sms(self, phone_number: str, text: str) -> dict:
        url = f"{self.settings.gateway_base_url}/message"
        payload = {
            "textMessage": {"text": text},
            "phoneNumbers": [phone_number],
            "simNumber": self.settings.gateway_sim_number,
        }
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.post(
                url,
                json=payload,
                auth=(self.settings.gateway_username, self.settings.gateway_password),
            )
            response.raise_for_status()
            return response.json() if response.content else {}

    async def register_webhook(self, webhook_id: str, webhook_url: str, event: str = "sms:received") -> dict:
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.post(
                f"{self.settings.gateway_base_url}/webhooks",
                json={"id": webhook_id, "url": webhook_url, "event": event},
                auth=(self.settings.gateway_username, self.settings.gateway_password),
            )
            response.raise_for_status()
            return response.json() if response.content else {}

