"""Settings, read once from environment variables (and backend/.env when it exists)."""
import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BACKEND_DIR / ".env")


def _path(name: str, default: str) -> Path:
    p = Path(os.getenv(name, default))
    return p if p.is_absolute() else BACKEND_DIR / p


@dataclass(frozen=True)
class Settings:
    sms_mode: str = os.getenv("SMS_MODE", "console")  # console | gateway
    police_alert_phone: str = os.getenv("POLICE_ALERT_PHONE", "")
    police_sms_lang: str = os.getenv("POLICE_SMS_LANG", "am")  # en | am | om | ti: language of the police SMS
    secret_key: str = os.getenv("SECRET_KEY", "")  # security.py must refuse to start staff login without it
    db_path: Path = _path("DB_PATH", "data/mela.db")
    files_dir: Path = _path("FILES_DIR", "data/files")


settings = Settings()
