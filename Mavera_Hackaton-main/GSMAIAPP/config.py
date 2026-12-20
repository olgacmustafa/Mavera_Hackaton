from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv


ROOT_DIR = Path(__file__).resolve().parent
load_dotenv(ROOT_DIR / ".env")


@dataclass
class Settings:
    api_url: str = os.getenv("ESITAI_API_URL", "http://127.0.0.1:8000").rstrip("/")
    api_key: str = os.getenv("ESITAI_API_KEY", "")
    phone_number: str = os.getenv("ESITAI_PHONE_NUMBER", "")
    central_phone_number: str = os.getenv("ESITAI_CENTRAL_PHONE_NUMBER", "")
    student_name: str = os.getenv("ESITAI_STUDENT_NAME", "Öğrenci")
    grade_level: str = os.getenv("ESITAI_GRADE_LEVEL", "9. sınıf")
    gsm_base_url: str = os.getenv("ESITAI_GSM_BASE_URL", "").rstrip("/")
    gsm_username: str = os.getenv("ESITAI_GSM_USERNAME", "")
    gsm_password: str = os.getenv("ESITAI_GSM_PASSWORD", "")
    database_path: Path = Path(os.getenv("ESITAI_DATABASE_PATH", "data/esitai_client.db"))
    request_timeout: float = float(os.getenv("ESITAI_REQUEST_TIMEOUT", "60"))
    local_webhook_ip: str = os.getenv("ESITAI_LOCAL_WEBHOOK_IP", "127.0.0.1")
    local_webhook_port: int = int(os.getenv("ESITAI_LOCAL_WEBHOOK_PORT", "8765"))
    connection_mode: str = os.getenv("ESITAI_CONNECTION_MODE", "Otomatik")

    def resolved_database_path(self) -> Path:
        return self.database_path if self.database_path.is_absolute() else ROOT_DIR / self.database_path


settings = Settings()


PERSISTED_KEYS = (
    "ESITAI_API_URL", "ESITAI_API_KEY", "ESITAI_PHONE_NUMBER", "ESITAI_CENTRAL_PHONE_NUMBER", "ESITAI_STUDENT_NAME",
    "ESITAI_GRADE_LEVEL", "ESITAI_GSM_BASE_URL", "ESITAI_GSM_USERNAME", "ESITAI_GSM_PASSWORD",
    "ESITAI_DATABASE_PATH", "ESITAI_REQUEST_TIMEOUT", "ESITAI_LOCAL_WEBHOOK_IP", "ESITAI_LOCAL_WEBHOOK_PORT",
    "ESITAI_CONNECTION_MODE",
)


def save_settings(updated: dict[str, str]) -> None:
    """Persist known settings without printing or exposing secret values."""
    env_path = ROOT_DIR / ".env"
    existing: dict[str, str] = {}
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            if "=" in line and not line.lstrip().startswith("#"):
                key, value = line.split("=", 1)
                existing[key.strip()] = value.strip()
    existing.update({key: value for key, value in updated.items() if key in PERSISTED_KEYS})
    lines: list[str] = []
    written: set[str] = set()
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            stripped = line.lstrip()
            key = line.split("=", 1)[0].strip() if "=" in line and not stripped.startswith("#") else ""
            if key in PERSISTED_KEYS:
                lines.append(f"{key}={existing.get(key, '')}")
                written.add(key)
            else:
                lines.append(line)
    lines.extend(f"{key}={existing.get(key, '')}" for key in PERSISTED_KEYS if key not in written)
    env_path.write_text("\n".join(lines).rstrip() + "\n", encoding="utf-8")


def apply_settings(updated: dict[str, str]) -> None:
    """Apply UI values to the live settings object used by all services."""
    settings.api_url = updated["ESITAI_API_URL"].rstrip("/")
    settings.api_key = updated["ESITAI_API_KEY"]
    settings.phone_number = updated["ESITAI_PHONE_NUMBER"]
    settings.central_phone_number = updated.get("ESITAI_CENTRAL_PHONE_NUMBER", settings.central_phone_number)
    settings.student_name = updated["ESITAI_STUDENT_NAME"]
    settings.grade_level = updated["ESITAI_GRADE_LEVEL"]
    settings.gsm_base_url = updated["ESITAI_GSM_BASE_URL"].rstrip("/")
    settings.gsm_username = updated["ESITAI_GSM_USERNAME"]
    settings.gsm_password = updated["ESITAI_GSM_PASSWORD"]
    settings.database_path = Path(updated["ESITAI_DATABASE_PATH"])
    settings.request_timeout = float(updated["ESITAI_REQUEST_TIMEOUT"])
    settings.local_webhook_ip = updated.get("ESITAI_LOCAL_WEBHOOK_IP", settings.local_webhook_ip)
    settings.local_webhook_port = int(updated.get("ESITAI_LOCAL_WEBHOOK_PORT", settings.local_webhook_port))
    settings.connection_mode = updated.get("ESITAI_CONNECTION_MODE", settings.connection_mode)
