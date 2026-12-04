"""Check-in alert: the SMS text and sending it.         OWNER: Eden      docs/BACKEND.md §3.4

Used by the timer (time ran out) and by /cancel with duress (emergency PIN).
The text is the same as the preview the app shows her (smsText() in frontend/src/vault/SafeTrip.jsx).
It never contains her name.
"""
import json
import logging
import sqlite3
from datetime import datetime, timedelta, timezone

from app.config import settings
from app.db import insert_once, now
from app.sms import send_sms

log = logging.getLogger("mela.checkin")
POLICE = "991"
ADDIS = timezone(timedelta(hours=3))  # Ethiopia has no daylight saving: always UTC+3

TEXTS = {
    "en": {
        "sms": "Mela safety alert: your contact did not check in by {time}. She was {details}. Last known place: {where}. Please call her, or the police on {police}.",
        "car": "in a {type}, plate {plate}{colour}", "place": "at {place}{person}", "person": ", meeting {person}",
        "unknown": "not known",
        "types": {"vtTaxi": "Taxi", "vtRide": "Ride app", "vtBajaj": "Bajaj", "vtBus": "Minibus", "vtOther": "Other"},
    },
    "am": {
        "sms": "የመላ የደህንነት ማንቂያ፦ ተጠሪዎ እስከ {time} ድረስ አላረጋገጠችም። {details} ነበረች። የመጨረሻ የታወቀ ቦታ፦ {where}። እባክዎ ይደውሉላት ወይም ለፖሊስ በ{police} ይደውሉ።",
        "car": "በ{type}፣ ታርጋ {plate}{colour}", "place": "በ{place}{person}", "person": "፣ ከ{person} ጋር",
        "unknown": "አይታወቅም",
        "types": {"vtTaxi": "ታክሲ", "vtRide": "የራይድ መተግበሪያ", "vtBajaj": "ባጃጅ", "vtBus": "ሚኒባስ", "vtOther": "ሌላ"},
    },
    "om": {
        "sms": "Akeekkachiisa nageenyaa Mela: namni isin qunnamtu hanga {time} hin mirkaneessine. {details} turte. Bakka dhumaa beekamu: {where}. Maaloo isheef bilbilaa, ykn poolisii {police} bilbilaa.",
        "car": "{type} keessa, taargaa {plate}{colour}", "place": "{place} irra{person}", "person": ", {person} waliin",
        "unknown": "hin beekamu",
        "types": {"vtTaxi": "Taaksii", "vtRide": "Appii raayidii", "vtBajaj": "Baajaajii", "vtBus": "Miinibaasii", "vtOther": "Kan biraa"},
    },
    "ti": {
        "sms": "መጠንቀቕታ ድሕንነት መላ፦ ተራኻቢኹም ክሳብ {time} ኣየረጋገጸትን። {details} ነይራ። ናይ መወዳእታ ዝፍለጥ ቦታ፦ {where}። በጃኹም ደውሉላ፣ ወይ ናብ ፖሊስ {police} ደውሉ።",
        "car": "ኣብ {type}፣ ሰሌዳ {plate}{colour}", "place": "ኣብ {place}{person}", "person": "፣ ምስ {person}",
        "unknown": "ኣይፍለጥን",
        "types": {"vtTaxi": "ታክሲ", "vtRide": "ራይድ", "vtBajaj": "ባጃጅ", "vtBus": "ሚኒባስ", "vtOther": "ካልእ"},
    },
}


def to_utc(value: str) -> str:
    """Any ISO time the phone sends ("…T10:30:00.000Z", "+03:00") → "2026-12-05T10:30:00Z".
    Stored in one format, so the timer can compare it with now() as text. Raises ValueError if not a time."""
    t = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if t.tzinfo is None:
        t = t.replace(tzinfo=timezone.utc)
    return t.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def sms_text(trip: sqlite3.Row, location: dict | None = None) -> str:
    d = json.loads(trip["details_json"] or "{}")
    t = TEXTS.get(d.get("lang"), TEXTS["en"])
    time = datetime.fromisoformat(trip["deadline_at"].replace("Z", "+00:00")).astimezone(ADDIS).strftime("%H:%M")
    if trip["mode"] == "car":
        details = t["car"].format(type=t["types"].get(d.get("vehicleType"), ""), plate=d.get("plate") or "",
                                  colour=f", {d['colour']}" if d.get("colour") else "")
    else:
        details = t["place"].format(place=d.get("place") or "",
                                    person=t["person"].format(person=d["person"]) if d.get("person") else "")
    lat, lng = (location["lat"], location["lng"]) if location else (trip["last_lat"], trip["last_lng"])
    where = f"osm.org/?mlat={lat:.5f}&mlon={lng:.5f}" if lat is not None and lng is not None else t["unknown"]
    return t["sms"].format(time=time, details=details, where=where, police=POLICE)


def send_trip_alert(db: sqlite3.Connection, trip_id: str, location: dict | None = None) -> bool:
    """Mark the trip 'alerted' and SMS every contact and the police number. Only once per trip.

    Returns False if the trip is not active (cancelled, already alerted, unknown).
    If sending fails, the trip goes back to 'active' so the timer tries again in 30 s:
    for a safety alert, a late SMS is better than none.
    """
    claimed = db.execute("UPDATE trips SET status = 'alerted', alerted_at = ? WHERE id = ? AND status = 'active'",
                         (now(), trip_id)).rowcount == 1
    if not claimed:
        return False
    trip = db.execute("SELECT * FROM trips WHERE id = ?", (trip_id,)).fetchone()
    if location:  # the place she was when she typed the emergency PIN is the newest one
        db.execute("UPDATE trips SET last_lat = ?, last_lng = ?, last_at = ? WHERE id = ?",
                   (location["lat"], location["lng"], now(), trip_id))
    text = sms_text(trip, location)
    phones = [c.get("phone") for c in json.loads(trip["contacts_json"] or "[]")] + [settings.police_alert_phone]
    try:
        for phone in dict.fromkeys(p for p in phones if p):  # each number once, in order
            send_sms(phone, text)
    except Exception:
        db.execute("UPDATE trips SET status = 'active', alerted_at = NULL WHERE id = ?", (trip_id,))
        log.exception("trip alert SMS failed, will retry (trip %s)", trip_id)  # the id only: never the text
        return False
    # Also on the police/EWLA alert list, like an SOS (source 'trip').
    lat = location["lat"] if location else trip["last_lat"]
    lng = location["lng"] if location else trip["last_lng"]
    insert_once(db, "alerts", {"id": f"trip-{trip_id}", "source": "trip", "device_id": trip["device_id"],
                               "lat": lat, "lng": lng, "at": now(), "created_at": now()})
    return True
