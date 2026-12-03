"""Check-in.                                  OWNER: Eden          docs/BACKEND.md §3.4

Build:
- POST /api/trips                  save a new check-in (status 'active', deadline_at).
- POST /api/trips/{id}/extend      deadline_at += minutes.
- POST /api/trips/{id}/location    keep her last known place (sent about every 2 minutes).
- POST /api/trips/{id}/cancel      duress false → stop, no SMS. duress true (emergency PIN) → SMS now.
The timer that sends the SMS when time runs out is in app/timer.py.

SMS text: copy smsText() in frontend/src/vault/SafeTrip.jsx. Never her name.
Done when: the app's Check-in no longer says it can't reach Mela's server, and a trip that runs out
prints the SMS once.
"""
from fastapi import APIRouter

from app.models import TripCancelIn, TripExtendIn, TripIn, TripLocationIn
from app.stubs import not_built

router = APIRouter(prefix="/api/trips", tags=["Check-in (Eden)"])


@router.post("")
def start_trip(body: TripIn):
    not_built("Eden")


@router.post("/{trip_id}/extend")
def extend_trip(trip_id: str, body: TripExtendIn):
    not_built("Eden")


@router.post("/{trip_id}/location")
def trip_location(trip_id: str, body: TripLocationIn):
    not_built("Eden")


@router.post("/{trip_id}/cancel")
def cancel_trip(trip_id: str, body: TripCancelIn):
    not_built("Eden")
