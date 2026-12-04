"""Check-in: the 4 endpoints, the timer and the SMS text (docs/BACKEND.md §3.4)."""
from dataclasses import replace

import pytest

from app import checkin, sms, timer
from app.db import connect


def trip(id="t1", deadline="2020-01-01T07:30:00.000Z", **extra):
    body = {
        "id": id, "mode": "car", "plate": "3-A12345", "colour": "white", "vehicleType": "vtTaxi",
        "place": "", "person": "", "note": "", "contacts": [{"name": "Hana", "phone": "0911000001"}],
        "minutes": 60, "startedAt": "2020-01-01T06:30:00.000Z", "deadlineAt": deadline,
        "location": {"lat": 9.0108, "lng": 38.7613, "accuracy": 20}, "lang": "en", "deviceId": "dev1",
    }
    return {**body, **extra}


def row(id):
    with connect() as db:
        return db.execute("SELECT * FROM trips WHERE id = ?", (id,)).fetchone()


@pytest.fixture(autouse=True)
def clean(monkeypatch):
    sms.sent.clear()
    monkeypatch.setattr(checkin, "settings", replace(checkin.settings, police_alert_phone="0911999999"))
    with connect() as db:
        db.execute("DELETE FROM trips")
        db.execute("DELETE FROM alerts")


def test_start_saves_once(client):
    assert client.post("/api/trips", json=trip()).json() == {}
    assert client.post("/api/trips", json=trip()).status_code == 200  # resend: fine, still one row
    r = row("t1")
    assert r["status"] == "active" and r["deadline_at"] == "2020-01-01T07:30:00Z"  # milliseconds removed
    assert (r["last_lat"], r["last_lng"]) == (9.0108, 38.7613)


def test_bad_body_is_rejected(client):
    assert client.post("/api/trips", json=trip(deadline="soon")).status_code == 422
    assert client.post("/api/trips", json={"id": "x"}).status_code == 422


def test_timer_sends_once_when_time_runs_out(client):
    client.post("/api/trips", json=trip("due"))
    client.post("/api/trips", json=trip("later", deadline="2999-01-01T00:00:00Z"))
    assert timer.check_due_trips() == 1
    assert timer.check_due_trips() == 0  # never twice
    assert [m["phone"] for m in sms.sent] == ["0911000001", "0911999999"]  # her contact, then the police
    assert row("due")["status"] == "alerted" and row("later")["status"] == "active"
    with connect() as db:
        assert db.execute("SELECT source FROM alerts WHERE id = 'trip-due'").fetchone()["source"] == "trip"


def test_sms_text_matches_the_app_and_never_names_her(client):
    client.post("/api/trips", json=trip())
    client.post("/api/trips/t1/location", json={"location": {"lat": 9.03, "lng": 38.74}})
    timer.check_due_trips()
    text = sms.sent[0]["text"]
    assert text == ("Mela safety alert: your contact did not check in by 10:30. She was in a Taxi, plate 3-A12345, white. "
                    "Last known place: osm.org/?mlat=9.03000&mlon=38.74000. Please call her, or the police on 991.")
    assert "Hana" not in text  # 07:30Z is 10:30 in Addis Ababa; the newest place is used


def test_sms_in_her_language_for_a_place(client):
    client.post("/api/trips", json=trip(mode="place", place="Piassa", person="Abel", lang="am", location=None))
    timer.check_due_trips()
    text = sms.sent[0]["text"]
    assert text.startswith("የመላ የደህንነት ማንቂያ") and "በPiassa፣ ከAbel ጋር" in text and "አይታወቅም" in text


def test_extend_sets_the_new_time_and_is_safe_twice(client):
    client.post("/api/trips", json=trip())
    for _ in range(2):
        client.post("/api/trips/t1/extend", json={"deadlineAt": "2999-01-01T00:00:00Z", "minutes": 30})
    assert row("t1")["deadline_at"] == "2999-01-01T00:00:00Z"
    assert timer.check_due_trips() == 0


def test_cancel_stops_the_alert(client):
    client.post("/api/trips", json=trip())
    assert client.post("/api/trips/t1/cancel", json={"duress": False}).json() == {}
    assert timer.check_due_trips() == 0 and sms.sent == []
    assert row("t1")["status"] == "cancelled"
    # Late messages for an ended trip change nothing.
    client.post("/api/trips/t1/extend", json={"deadlineAt": "2999-01-01T00:00:00Z"})
    assert row("t1")["status"] == "cancelled"


def test_emergency_pin_cancel_alerts_now(client):
    client.post("/api/trips", json=trip(deadline="2999-01-01T00:00:00Z"))
    client.post("/api/trips/t1/cancel", json={"duress": True, "location": {"lat": 9.05, "lng": 38.76}})
    assert len(sms.sent) == 2 and "mlat=9.05000" in sms.sent[0]["text"]
    assert row("t1")["status"] == "alerted"
    client.post("/api/trips/t1/cancel", json={"duress": True})  # resent: no second SMS
    assert len(sms.sent) == 2


def test_unknown_trip_answers_200(client):
    for path, body in [("cancel", {"duress": False}), ("extend", {"deadlineAt": "2999-01-01T00:00:00Z"}),
                       ("location", {"location": {"lat": 9.0, "lng": 38.7}})]:
        assert client.post(f"/api/trips/nope/{path}", json=body).status_code == 200


def test_failed_sms_is_retried(client, monkeypatch):
    client.post("/api/trips", json=trip())

    def broken(phone, text):
        raise RuntimeError("gateway down")

    monkeypatch.setattr(checkin, "send_sms", broken)
    assert timer.check_due_trips() == 0
    assert row("t1")["status"] == "active"  # not lost: tried again on the next round
    monkeypatch.setattr(checkin, "send_sms", sms.send_sms)
    assert timer.check_due_trips() == 1
