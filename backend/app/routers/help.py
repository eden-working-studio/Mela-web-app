"""Nearby help places, using rounded coordinates and server-side OpenStreetMap lookups."""
import re
import threading
import time
from math import cos, radians, hypot

import httpx
from fastapi import APIRouter, HTTPException, Query

from app.db import connect

router = APIRouter(prefix="/api/help", tags=["Help (Dagi)"])

_LOOKUPS = ("hospital", "health center", "clinic", "police")
_KINDS = {
    "hospital": "hospital",
    "clinic": "health",
    "doctors": "health",
    "centre": "health",
    "midwife": "midwife",
    "police": "police",
}
_NOT_FOR_HER = re.compile(
    r"dental|dentist|aesthetic|beauty|cosmetic|veterinar|animal|optic|\beye\b|"
    r"laborator|diagnos|imaging|vaccin|pharmac|physiotherap|\bspa\b",
    re.IGNORECASE,
)
_BOX_DEGREES = 0.05
_CACHE_SECONDS = 10 * 60
_REQUEST_INTERVAL = 1.1
_USER_AGENT = "Mela safety app nearby-place lookup"
_cache: dict[tuple[float, float, str], tuple[float, list[dict]]] = {}
_cache_lock = threading.Lock()
_request_lock = threading.Lock()
_last_request_at = 0.0


def _distance_metres(a: list[float], b: list[float]) -> float:
    x = (b[0] - a[0]) * 111_320 * cos(radians((a[1] + b[1]) / 2))
    y = (b[1] - a[1]) * 110_540
    return hypot(x, y)


def _nominatim_get(params: dict[str, str]) -> list[dict]:
    global _last_request_at
    with _request_lock:
        delay = _REQUEST_INTERVAL - (time.monotonic() - _last_request_at)
        if delay > 0:
            time.sleep(delay)
        try:
            response = httpx.get(
                "https://nominatim.openstreetmap.org/search",
                params=params,
                headers={"User-Agent": _USER_AGENT},
                timeout=10,
            )
            response.raise_for_status()
            rows = response.json()
            if not isinstance(rows, list):
                raise ValueError("Nominatim returned an invalid response")
            return rows
        finally:
            _last_request_at = time.monotonic()


def _phone_of(tags: dict) -> str | None:
    raw = (
        tags.get("phone") or tags.get("contact:phone") or tags.get("phone:mobile")
        or tags.get("contact:mobile") or ""
    )
    phone = re.split(r"[;,/]", raw)[0].strip()
    return phone if len(re.sub(r"[^\d+]", "", phone)) >= 3 else None


def _partner_places(lat: float, lng: float) -> list[dict]:
    with connect() as db:
        rows = db.execute(
            """SELECT id, kind, name, area, subcity, lat, lng, phone
               FROM partners
               WHERE lat BETWEEN ? AND ? AND lng BETWEEN ? AND ?""",
            (
                lat - _BOX_DEGREES, lat + _BOX_DEGREES,
                lng - _BOX_DEGREES, lng + _BOX_DEGREES,
            ),
        ).fetchall()
    return [
        {
            "id": row["id"],
            "kind": row["kind"],
            "name": row["name"],
            "area": row["area"],
            "subcity": row["subcity"],
            "at": [row["lng"], row["lat"]],
            "phone": row["phone"],
        }
        for row in rows
    ]


def _osm_places(lat: float, lng: float, lang: str) -> tuple[list[dict], int]:
    found: dict[str, dict] = {}
    successful_lookups = 0
    for query in _LOOKUPS:
        params = {
            "q": query,
            "format": "jsonv2",
            "limit": "40",
            "extratags": "1",
            "addressdetails": "1",
            "bounded": "1",
            "countrycodes": "et",
            "viewbox": ",".join(
                f"{value:.2f}" for value in (
                    lng - _BOX_DEGREES, lat + _BOX_DEGREES,
                    lng + _BOX_DEGREES, lat - _BOX_DEGREES,
                )
            ),
            "accept-language": f"{lang},en",
        }
        try:
            rows = _nominatim_get(params)
        except (httpx.HTTPError, ValueError):
            continue
        successful_lookups += 1
        for item in rows:
            if not isinstance(item, dict):
                continue
            kind = _KINDS.get(item.get("type"))
            if (
                not kind
                or item.get("category") not in {"amenity", "healthcare"}
                or not isinstance(item.get("name"), str)
                or not item["name"].strip()
                or _NOT_FOR_HER.search(item["name"])
            ):
                continue
            try:
                at = [float(item["lon"]), float(item["lat"])]
                place_id = f'{item["osm_type"]}{item["osm_id"]}'
            except (KeyError, TypeError, ValueError):
                continue
            tags = item.get("extratags")
            address = item.get("address")
            phone = _phone_of(tags) if isinstance(tags, dict) else None
            twin = found.get(place_id)
            if twin is None:
                twin = next(
                    (
                        place for place in found.values()
                        if place["name"].casefold() == item["name"].casefold()
                        and _distance_metres(place["at"], at) < 300
                    ),
                    None,
                )
            if twin:
                twin["phone"] = twin["phone"] or phone
                continue
            if not isinstance(address, dict):
                address = {}
            found[place_id] = {
                "id": place_id,
                "kind": kind,
                "name": item["name"],
                "area": (
                    address.get("suburb") or address.get("neighbourhood")
                    or address.get("quarter") or address.get("road") or ""
                ),
                "subcity": (
                    address.get("county") or address.get("city_district")
                    or address.get("city") or ""
                ),
                "at": at,
                "phone": phone,
            }
    return list(found.values()), successful_lookups


@router.get("/nearby")
def nearby(
    lat: float = Query(ge=-90, le=90),
    lng: float = Query(ge=-180, le=180),
    lang: str = Query(default="en", pattern="^(en|am|om|ti)$"),
):
    # The client already rounds coordinates; round again so this endpoint never forwards
    # a more precise location to Nominatim.
    area_lat, area_lng = round(lat, 2), round(lng, 2)
    key = (area_lat, area_lng, lang)
    now = time.monotonic()
    with _cache_lock:
        cached = _cache.get(key)
        if cached and now - cached[0] < _CACHE_SECONDS:
            osm_places = list(cached[1])
        else:
            osm_places = None

    partners = _partner_places(area_lat, area_lng)
    if osm_places is None:
        osm_places, successes = _osm_places(area_lat, area_lng, lang)
        if successes == 0:
            if not partners:
                raise HTTPException(status_code=503, detail="Nearby places are temporarily unavailable")
            osm_places = []
        if successes == len(_LOOKUPS):
            with _cache_lock:
                _cache[key] = (time.monotonic(), list(osm_places))

    osm_places.sort(key=lambda place: _distance_metres([area_lng, area_lat], place["at"]))
    partners.sort(key=lambda place: _distance_metres([area_lng, area_lat], place["at"]))
    return partners + osm_places
