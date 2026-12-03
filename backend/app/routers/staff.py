"""EWLA and police dashboards (staff only).   OWNER: Tsio          docs/BACKEND.md §3.6
Login and permissions come from app/security.py (Turkeet). She never logs in here.

Build:
- POST  /api/staff/login                 {username, password} → {token}
- GET   /api/staff/alerts?status=open    live alerts, newest first, with location
- GET   /api/staff/reports?receiver=ewla reports for this partner only
- GET   /api/staff/reports/{id}          one report: files, seal check, her contact rules
- PATCH /api/staff/reports/{id}          {status: accepted|closed, note}
- GET   /api/staff/trips?phone=0911…     police: find a check-in by a contact's phone
- GET   /api/staff/files/{item_id}       download a file (only staff of a receiver of that report)

Rules: EWLA staff see only EWLA reports, police only police ones. Write every view and download
to the audit table. Show her safe time and code word in large text: staff never say "EWLA" or "police".
The dashboard pages themselves can be simple HTML served from here, or a small separate front end.
"""
from fastapi import APIRouter

from app.stubs import not_built

router = APIRouter(prefix="/api/staff", tags=["Staff dashboards (Tsio)"])


@router.post("/login")
def login():
    not_built("Tsio + Turkeet")


@router.get("/alerts")
def list_alerts(status: str = "open"):
    not_built("Tsio")


@router.get("/reports")
def list_reports(receiver: str = "ewla"):
    not_built("Tsio")


@router.get("/reports/{report_id}")
def get_report(report_id: str):
    not_built("Tsio")


@router.patch("/reports/{report_id}")
def update_report(report_id: str):
    not_built("Tsio")


@router.get("/trips")
def find_trips(phone: str):
    not_built("Tsio")


@router.get("/files/{item_id}")
def download_file(item_id: str):
    not_built("Tsio")
