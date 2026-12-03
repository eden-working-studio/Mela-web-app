"""SOS and emergency-PIN alerts.            OWNER: Turkeet       docs/BACKEND.md §3.1

Build:
- POST /api/alerts          save; show at the top of the police and EWLA pages; send_sms() to the police number.
                            `source` duress_* = she was forced to type her PIN: treat like SOS.
                            No `id` in the body → make one. Answer {"id": "<alert id>"}.
- POST /api/alerts/cancel   she stopped SOS with her PIN: status 'cancelled', keep it (greyed), no more SMS.

Rules: the same request twice → 200 again, still one row (use db.insert_once). Never log the body.
Done when: hold SOS in the app → an alert row is saved and the SMS prints in the terminal.
"""
from fastapi import APIRouter

from app.models import AlertCancelIn, AlertIn
from app.stubs import not_built

router = APIRouter(prefix="/api/alerts", tags=["Alerts (Turkeet)"])


@router.post("")
def create_alert(body: AlertIn):
    not_built("Turkeet")


@router.post("/cancel")
def cancel_alert(body: AlertCancelIn):
    not_built("Turkeet")
