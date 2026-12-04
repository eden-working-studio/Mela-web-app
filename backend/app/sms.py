"""Sending SMS. Everyone calls send_sms(); only SMS_MODE decides what really happens.

- SMS_MODE=console (default): prints the SMS in the terminal and keeps it in `sent`, for tests.
- SMS_MODE=gateway: really sends it. Not built yet; the team picks the service (docs/BACKEND.md §4.2).
"""
from app.config import settings

sent: list[dict] = []  # console mode only: what would have been sent (tests check this)


def send_sms(phone: str, text: str) -> bool:
    if settings.sms_mode == "console":
        sent.append({"phone": phone, "text": text})
        print(f"[SMS console] to {phone}: {text}", flush=True)  # flush: shows at once, even in a log file
        return True
    if settings.sms_mode == "gateway":
        # TODO(team): the real SMS service. Never log the phone number or the text here.
        raise NotImplementedError("SMS gateway not chosen yet: see docs/BACKEND.md §4.2")
    raise ValueError(f"Unknown SMS_MODE: {settings.sms_mode!r} (use console or gateway)")
