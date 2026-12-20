from dataclasses import dataclass
import os
from pathlib import Path

from dotenv import load_dotenv

ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / ".env")


@dataclass(frozen=True)
class Settings:
    database_path: Path = Path(os.getenv("DATABASE_PATH", "data/esitai.db"))
    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "")
    gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    gateway_base_url: str = os.getenv("SMS_GATEWAY_BASE_URL", "http://127.0.0.1:8080").rstrip("/")
    gateway_username: str = os.getenv("SMS_GATEWAY_USERNAME", "")
    gateway_password: str = os.getenv("SMS_GATEWAY_PASSWORD", "")
    gateway_sim_number: int = int(os.getenv("SMS_GATEWAY_SIM_NUMBER", "1"))
    webhook_secret: str = os.getenv("WEBHOOK_SECRET", "")
    webhook_secret_header: str = os.getenv("WEBHOOK_SECRET_HEADER", "X-EsiAI-Webhook-Secret")
    webhook_url: str = os.getenv("WEBHOOK_URL", "")
    max_sms_chars: int = int(os.getenv("MAX_SMS_CHARS", "480"))

    def resolved_database_path(self) -> Path:
        path = self.database_path
        return path if path.is_absolute() else ROOT_DIR / path


settings = Settings()

