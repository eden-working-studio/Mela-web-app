"""Help: places near her.                      OWNER: Dagi

Build:
- GET /api/help/nearby?lat=9.01&lng=38.76   → a list in the shape the app uses now
  (frontend/src/help/nearby.js): {id, kind, name, area, subcity, at: [lng, lat], phone}
  kind = hospital | health | midwife | police; subcity = Bole, Kirkos, Arada…

- The app sends only a rounded area (2 decimals, about 1 km). Never ask for more.
- Places from OpenStreetMap Nominatim on the server: at most 1 request a second; keep results 10 minutes per area.
- Add a `partners` table for places the team has checked (one-stop centres…): show them first.
"""
from fastapi import APIRouter

from app.stubs import not_built

router = APIRouter(prefix="/api/help", tags=["Help (Dagi)"])


@router.get("/nearby")
def nearby(lat: float, lng: float, lang: str = "en"):
    not_built("Dagi")
