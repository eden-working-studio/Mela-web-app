"""731 silent line.                           OWNER: Turkeet       docs/BACKEND.md §3.5

A call to the line is answered silently, recorded for 3 minutes, then saved as an alert + a report to
police and EWLA, and the police get an SMS. The phone or provider calls these webhooks; the exact body
depends on what the team chooses (for the demo: an Android phone with a SIM that auto-answers and uploads).

Build:
- POST /api/voice/incoming    a call started (caller number, time)
- POST /api/voice/recording   the recording is ready (upload) → alert + report + SMS

Protect both with a shared secret from .env, so no one else can post fake calls.
"""
from fastapi import APIRouter, Request

from app.stubs import not_built

router = APIRouter(prefix="/api/voice", tags=["731 line (Turkeet)"])


@router.post("/incoming")
async def call_incoming(request: Request):
    not_built("Turkeet")


@router.post("/recording")
async def call_recording(request: Request):
    not_built("Turkeet")
