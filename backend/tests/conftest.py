"""Shared test setup: every test run uses a fresh, empty database in a temp folder and console SMS."""
import os
import tempfile

_tmp = tempfile.mkdtemp(prefix="mela-test-")
os.environ["DB_PATH"] = os.path.join(_tmp, "test.db")
os.environ["FILES_DIR"] = os.path.join(_tmp, "files")
os.environ["SMS_MODE"] = "console"
# Fictional police number. Set before the app is imported so a real number in .env is not used.
os.environ["POLICE_ALERT_PHONE"] = "0911000000"
# Staff tokens are signed with this. Set before the app is imported (config reads it once).
# A real SECRET_KEY belongs in backend/.env, never in git. This value is for tests only.
os.environ["SECRET_KEY"] = "test-only-secret-key-0123456789abcdef"
# Shared secret for the 731 webhooks. A real one belongs in backend/.env, never in git.
os.environ["VOICE_SECRET"] = "test-only-voice-secret"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


@pytest.fixture
def client():
    from app.security import clear_limits
    clear_limits()
    with TestClient(app) as c:  # `with` runs start-up: tables are created
        yield c
