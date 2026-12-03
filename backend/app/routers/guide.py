"""AI guide ("Ask" button in the app).       OWNER: Dagi

Build:
- POST /api/guide/ask   {question, lang} → {"answer": ["line 1", "line 2", …]}

- Only explains how to use Mela. Today's answers are in frontend/src/guide/answers.js: the source of truth.
- Danger words (hit, hurt, rape, follow…) → first say: SOS, 731, police 991, GBV line 7711.
- Answer in her language: en, am, om, ti.
- Never save or log the question. Send nothing about her to an outside AI service. Keys only in .env.
"""
from fastapi import APIRouter

from app.models import GuideAskIn
from app.stubs import not_built

router = APIRouter(prefix="/api/guide", tags=["AI guide (Dagi)"])


@router.post("/ask")
def ask(body: GuideAskIn):
    not_built("Dagi")
