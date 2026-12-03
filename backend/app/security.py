"""Staff login, roles and audit, used by everyone.   OWNER: Turkeet   docs/BACKEND.md §3.6

Build (give Tsio the first two on day one, the dashboards need them):
- hash_password / check_password     with bcrypt
- make_token / require_staff         a token on every staff request; require_staff is a FastAPI dependency:
                                         @router.get("/reports")
                                         def list_reports(staff = Depends(require_staff("ewla"))): ...
- audit(staff_id, action, target_id) write to the audit table on every view and download
- Refuse to start staff login if settings.secret_key is empty.
- Rate limits on public endpoints; size limits on bodies and files.
"""
from fastapi import HTTPException

Partner = str  # "ewla" | "police" | "line"


def hash_password(password: str) -> str:
    raise NotImplementedError("Turkeet: bcrypt")


def check_password(password: str, password_hash: str) -> bool:
    raise NotImplementedError("Turkeet: bcrypt")


def make_token(staff_id: str, partner: Partner) -> str:
    raise NotImplementedError("Turkeet: signed token with settings.secret_key")


def require_staff(*partners: Partner):
    """FastAPI dependency: only logged-in staff of these partners get in."""
    def dependency():
        raise HTTPException(status_code=501, detail="Staff login not built yet (Turkeet)")
    return dependency


def audit(staff_id: str, action: str, target_id: str | None = None) -> None:
    raise NotImplementedError("Turkeet: insert into the audit table")
