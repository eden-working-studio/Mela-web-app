"""Navigation through our server, so outside servers never see where she goes.
                                               OWNER: Edi           docs/BACKEND.md §3.7
Today the app calls these outside servers itself (frontend/src/route/routing.js):
  search: https://nominatim.openstreetmap.org/search
  routes: https://routing.openstreetmap.de/routed-foot/route/v1/foot

Build:
- GET /api/places/search?q=Piassa&lat=9.01&lng=38.76&lang=am   → same list Nominatim gives
- GET /api/routes/walk?from=38.76,9.01&to=38.75,9.03            → walking routes with alternatives (OSRM)
- GET /api/safety?bbox=38.74,9.02,38.77,9.04                    → features like frontend/src/route/demoArea.js:
                                                                  light, busy (open hours), police, incident

Never log q, from or to: together they say where she lives and goes. Nominatim: 1 request a second, cache 10 min.
"""
from fastapi import APIRouter, Query

from app.stubs import not_built

router = APIRouter(tags=["Navigation (Edi)"])


@router.get("/api/places/search")
def search_places(q: str, lat: float | None = None, lng: float | None = None, lang: str = "en"):
    not_built("Edi")


@router.get("/api/routes/walk")
def walking_routes(from_: str = Query(alias="from"), to: str = Query()):
    not_built("Edi")


@router.get("/api/safety")
def safety(bbox: str):
    not_built("Edi")
