"""Checks for the shared skeleton. Each person adds their own file: test_alerts.py, test_reports.py…

For every endpoint you build, test at least:
  1. a normal request → 200 and the right JSON
  2. the same request twice → still 200, still one row
  3. a broken body → 4xx
"""
from app import sms
from app.db import connect, insert_once
from app.models import AlertIn, ReportIn, TripExtendIn, TripIn


def test_server_starts(client):
    assert client.get("/api/health").json() == {"ok": True}


def test_every_endpoint_the_app_calls_exists(client):
    paths = client.get("/openapi.json").json()["paths"]
    for p in [
        "/api/alerts", "/api/alerts/cancel",
        "/api/reports", "/api/reports/{report_id}/contact", "/api/reports/{report_id}/files/{item_id}",
        "/api/trips", "/api/trips/{trip_id}/extend", "/api/trips/{trip_id}/location", "/api/trips/{trip_id}/cancel",
    ]:
        assert p in paths, p


def test_models_accept_what_the_app_sends():
    # Bodies copied from docs/BACKEND.md §3, plus an unknown field: ignored, not an error.
    AlertIn(**{"id": "6f1c", "source": "sos", "deviceId": "b2a9",
               "location": {"lat": 9.0108, "lng": 38.7613, "accuracy": 20}, "at": "2026-12-05T09:30:00Z"})
    AlertIn(**{"source": "duress_pin", "deviceId": "b2a9", "location": None, "at": "2026-12-05T09:30:00Z"})
    ReportIn(**{
        "id": "a41e", "createdAt": "2026-12-05T09:40:00Z", "receivers": ["ewla"], "description": "",
        "items": [{"id": "c7", "type": "photo", "mime": "image/jpeg", "note": "", "capturedAt": "2026-12-05T09:12:00Z",
                   "timeZone": "Africa/Addis_Ababa", "location": None, "sha256": "3938d202", "size": 184233, "imported": None}],
        "contact": {"method": "app", "phone": "", "safeTime": "anytime", "visitDate": "", "codeWord": ""},
        "status": "waiting", "caseCode": None, "deviceId": "b2a9", "somethingNew": 1,
    })
    TripIn(**{
        "id": "e93b", "mode": "car", "plate": "3-A12345", "colour": "white", "vehicleType": "vtTaxi",
        "place": "", "person": "", "note": "", "contacts": [{"name": "Hana", "phone": "0911000000"}],
        "minutes": 60, "startedAt": "2026-12-05T09:30:00Z", "deadlineAt": "2026-12-05T10:30:00Z",
        "location": None, "lang": "am", "deviceId": "b2a9",
    })
    TripExtendIn(**{"deadlineAt": "2026-12-05T11:00:00Z", "minutes": 30})


def test_insert_once_ignores_a_duplicate(client):
    row = {"id": "a1", "source": "sos", "at": "2026-12-05T09:30:00Z", "created_at": "2026-12-05T09:30:01Z"}
    with connect() as db:
        assert insert_once(db, "alerts", row) is True
        assert insert_once(db, "alerts", row) is False
        assert db.execute("SELECT COUNT(*) FROM alerts WHERE id = 'a1'").fetchone()[0] == 1


def test_sms_console_mode_keeps_the_message():
    sms.sent.clear()
    assert sms.send_sms("0911000000", "test") is True
    assert sms.sent == [{"phone": "0911000000", "text": "test"}]
