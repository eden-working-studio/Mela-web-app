import httpx

from app.db import connect
from app.routers import help as help_router


def test_guide_answers_and_prioritizes_danger(client):
    normal = client.post("/api/guide/ask", json={"question": "How do I open Mela?", "lang": "en"})
    assert normal.status_code == 200
    assert "Hold + for 1 second" in "\n".join(normal.json()["answer"])

    urgent = client.post(
        "/api/guide/ask",
        json={"question": "How do I save a photo? I am scared and being followed.", "lang": "en"},
    )
    assert urgent.status_code == 200
    assert urgent.json()["answer"][0] == "If you are in danger now:"
    assert any("731" in line for line in urgent.json()["answer"])
    assert any("991" in line for line in urgent.json()["answer"])


def test_guide_language_notice_and_question_limit(client):
    response = client.post("/api/guide/ask", json={"question": "How do I open Mela?", "lang": "am"})
    assert response.status_code == 200
    assert response.json()["answer"][0] == "ለጊዜው መልሶቹ በእንግሊዝኛ ናቸው።"

    too_long = client.post("/api/guide/ask", json={"question": "x" * 501, "lang": "en"})
    assert too_long.status_code == 422


def test_nearby_uses_rounded_area_caches_and_returns_partners_first(client, monkeypatch):
    with connect() as db:
        db.execute(
            """INSERT INTO partners (id, kind, name, area, subcity, lat, lng, phone)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            ("partner-1", "health", "Verified Health Centre", "Piassa", "Arada", 9.02, 38.77, "09110000000"),
        )

    calls = []

    def fake_nominatim(params):
        calls.append(params)
        if params["q"] != "hospital":
            return []
        return [{
            "category": "amenity",
            "type": "hospital",
            "name": "Nearby Hospital",
            "osm_type": "node",
            "osm_id": 123,
            "lat": "9.03",
            "lon": "38.78",
            "address": {"county": "Arada", "suburb": "Piassa"},
            "extratags": {"phone": "+251 11 123 4567"},
        }, {
            "category": "amenity",
            "type": "clinic",
            "name": "Dental Clinic",
            "osm_type": "node",
            "osm_id": 456,
            "lat": "9.03",
            "lon": "38.78",
        }]

    monkeypatch.setattr(help_router, "_nominatim_get", fake_nominatim)
    with help_router._cache_lock:
        help_router._cache.clear()

    response = client.get("/api/help/nearby?lat=9.0149&lng=38.7649&lang=en")
    assert response.status_code == 200
    places = response.json()
    assert places[0] == {
        "id": "partner-1",
        "kind": "health",
        "name": "Verified Health Centre",
        "area": "Piassa",
        "subcity": "Arada",
        "at": [38.77, 9.02],
        "phone": "09110000000",
    }
    assert [place["name"] for place in places] == ["Verified Health Centre", "Nearby Hospital"]
    assert places[1]["phone"] == "+251 11 123 4567"
    assert len(calls) == 4
    assert calls[0]["viewbox"] == "38.71,9.06,38.81,8.96"

    cached = client.get("/api/help/nearby?lat=9.0149&lng=38.7649&lang=en")
    assert cached.status_code == 200
    assert cached.json() == places
    assert len(calls) == 4


def test_nearby_returns_service_error_if_all_lookups_fail(client, monkeypatch):
    def unavailable(_params):
        raise httpx.ConnectError("offline")

    monkeypatch.setattr(help_router, "_nominatim_get", unavailable)
    with help_router._cache_lock:
        help_router._cache.clear()
    response = client.get("/api/help/nearby?lat=9.11&lng=38.81")
    assert response.status_code == 503


def test_nearby_still_returns_verified_partners_when_osm_is_unavailable(client, monkeypatch):
    with connect() as db:
        db.execute(
            """INSERT INTO partners (id, kind, name, lat, lng)
               VALUES (?, ?, ?, ?, ?)""",
            ("partner-offline", "police", "Verified Police Station", 9.22, 38.42),
        )

    def unavailable(_params):
        raise httpx.ConnectError("offline")

    monkeypatch.setattr(help_router, "_nominatim_get", unavailable)
    with help_router._cache_lock:
        help_router._cache.clear()
    response = client.get("/api/help/nearby?lat=9.22&lng=38.42")
    assert response.status_code == 200
    assert [place["name"] for place in response.json()] == ["Verified Police Station"]


def test_nominatim_requests_are_spaced_at_least_one_second(monkeypatch):
    clock = [0.0]
    request_times = []

    class Response:
        def raise_for_status(self):
            return None

        def json(self):
            return []

    def fake_get(*_args, **_kwargs):
        request_times.append(clock[0])
        return Response()

    monkeypatch.setattr(help_router.time, "monotonic", lambda: clock[0])
    monkeypatch.setattr(help_router.time, "sleep", lambda delay: clock.__setitem__(0, clock[0] + delay))
    monkeypatch.setattr(httpx, "get", fake_get)
    with help_router._request_lock:
        help_router._last_request_at = 0.0
    help_router._nominatim_get({})
    help_router._nominatim_get({})
    assert request_times[1] - request_times[0] >= 1.0
