# Mela server (backend)

FastAPI + SQLite. The skeleton is ready: every endpoint the app needs already exists and answers
**501 "not built yet"**. Your job is to replace the `not_built(...)` line in your file with the real code.
While an endpoint answers 501, the phone keeps what she sent and tries again later, so nothing is lost.

The full plan (every request and answer): [../docs/BACKEND.md](../docs/BACKEND.md).

## Run it

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # then fill in .env (never commit it)
uvicorn app.main:app --reload --port 8000 --no-access-log
```

- Open **http://localhost:8000/docs**: every endpoint, with a "Try it out" button.
- Run the app too (`cd frontend && npm run dev`): it forwards every `/api/...` call to this server.
- `--no-access-log` stays on: the access log would write URLs that say where she is going.

## Tests

```bash
cd backend
source .venv/bin/activate
pytest
```

Each test run uses a fresh empty database and prints SMS instead of sending them.
Add your own file (`tests/test_alerts.py`, `tests/test_reports.py`…). For every endpoint you build, test:

1. a normal request → 200 and the right JSON,
2. **the same request twice** → still 200, still one row (the phone resends when it gets no answer),
3. a broken body → 4xx.

## Who works where

| Person | Your files | Plan |
|--------|-----------|------|
| Eden | `app/routers/trips.py`, `app/timer.py` | BACKEND.md §3.4 |
| Dagi | `app/routers/guide.py`, `app/routers/help.py` | `guide.py` / `help.py` top comment |
| Edi | `app/routers/navigate.py` | BACKEND.md §3.7 |
| Tsio | `app/routers/reports.py`, `app/routers/staff.py` | BACKEND.md §3.2, §3.3, §3.6 |
| Turkeet | `app/routers/alerts.py`, `app/routers/voice.py`, `app/security.py` | BACKEND.md §3.1, §3.5, §3.6 |

**Security is ready for Tsio.** `app/security.py` has the password hash, the signed token,
`require_staff`, the audit row, and the request limits. The login route is still Tsio's
(`app/routers/staff.py`). Handoff, including the function names: [BACKEND.md §3.6](../docs/BACKEND.md#36-partner-dashboards-staff-only).
SOS alerts are saved, and the police text prints in the terminal (`SMS_MODE=console`).
The 731 webhooks are ready in `app/routers/voice.py`: a call is saved, then the recording becomes
one alert, one report to police and EWLA, and one police text. The demo phone still has to
upload that recording. Set `VOICE_SECRET` in `.env`. A real Ethio telecom 731 number is not part of this.

The comment at the top of each file says what to build and when it is done.

## Shared files (change them only with the team)

| File | What it is |
|------|------------|
| `app/main.py` | Starts the server, adds every router, creates tables, runs the Check-in timer. Also installs `LimitMiddleware` from `security.py` (rate limit and body size on `POST /api`) |
| `app/config.py` | Settings from `.env`: `SMS_MODE`, `POLICE_ALERT_PHONE`, `SECRET_KEY`, `DB_PATH`, `FILES_DIR` |
| `app/db.py` | The tables, `connect()` and `insert_once()` (saves a row unless it is already there) |
| `app/models.py` | The exact JSON the app sends. Change only together with the front end |
| `app/sms.py` | `send_sms(phone, text)`: prints in `console` mode, real SMS in `gateway` mode (to choose) |
| `app/stubs.py` | `not_built()`: the 501 placeholder. Remove the call when you build yours |

Adding a column or table: edit `SCHEMA` in `app/db.py` and say so in your pull request. While coding,
it is fine to delete `backend/data/mela.db` to start again with empty tables.

## Dagi's guide and nearby-help endpoints

- `POST /api/guide/ask` accepts `{"question":"How do I open Mela?","lang":"en"}` and returns
  `{"answer":["..."]}`. It matches the curated topics from `frontend/src/guide/answers.js`; danger
  questions get the emergency guidance first. Questions are not saved or sent to an outside AI.
  The existing answers are English; Amharic, Afaan Oromoo and Tigrinya requests receive the app's
  existing language notice until reviewed translations are available.
- `GET /api/help/nearby?lat=9.01&lng=38.76&lang=en` returns places in the shape used by Help.
  Coordinates are rounded before being sent to Nominatim. Requests are spaced at least 1.1 seconds
  apart, and complete lookup results are cached for 10 minutes per rounded area and language.
- The `partners` table in `app/db.py` holds team-verified locations and returns them before OSM
  results. It starts empty; add only verified places, using `kind` `hospital`, `health`, `midwife`,
  or `police`, and coordinates in latitude/longitude columns.

## Example: an endpoint that accepts duplicates

```python
from app.db import connect, insert_once, now

@router.post("")
def create_alert(body: AlertIn):
    alert_id = body.id or str(uuid.uuid4())
    loc = body.location
    with connect() as db:
        is_new = insert_once(db, "alerts", {
            "id": alert_id, "source": body.source, "device_id": body.deviceId,
            "lat": loc.lat if loc else None, "lng": loc.lng if loc else None,
            "accuracy": loc.accuracy if loc else None, "at": body.at, "created_at": now(),
        })
    if is_new:
        send_sms(settings.police_alert_phone, "…")   # only the first time
    return {"id": alert_id}
```

## Rules

- Answer 2xx only **after** the data is saved: on 2xx the phone deletes its copy.
- Never log request bodies, descriptions, phone numbers, locations or files. Never ask for her name.
- Secrets only in `.env`. Fictional data only in tests.
- Your own branch (`backend/<part>`), small pull requests into `main`, `pytest` passing.
