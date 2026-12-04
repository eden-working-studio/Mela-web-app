"""Mela server: starts the app, creates the tables, runs the Check-in timer.

Run (from backend/):  uvicorn app.main:app --reload --port 8000 --no-access-log
Try every endpoint:   http://localhost:8000/docs

--no-access-log: the access log would write URLs like /api/places/search?q=<where she goes>.
"""
import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app import timer
from app.db import init_db
from app.routers import alerts, guide, help, navigate, reports, staff, trips, voice
from app.security import LimitMiddleware


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    task = asyncio.create_task(timer.run_forever())
    yield
    task.cancel()


app = FastAPI(title="Mela server", version="0.1.0", lifespan=lifespan)
# Rate limit and body size on POST /api. See app/security.py. Last added runs first.
app.add_middleware(LimitMiddleware)

for r in (alerts, voice, reports, staff, trips, guide, help, navigate):
    app.include_router(r.router)


@app.get("/api/health", tags=["Server"])
def health():
    """Is the server up? The team (and later the app) can check this."""
    return {"ok": True}
