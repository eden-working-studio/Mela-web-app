"""Reports to EWLA (and police for SOS).      OWNER: Tsio          docs/BACKEND.md §3.2, §3.3

Build:
- POST /api/reports                         save the report + its items (file list); make a short case code
                                            staff can say on the phone (MEL-4821). Answer {"caseCode": "MEL-4821"}.
                                            The app then shows "Sent". Same report twice → same answer, one row.
- POST /api/reports/{id}/contact            save how/when she may be contacted (method, safeTime, codeWord).
- POST /api/reports/{id}/files/{item_id}    body = raw file bytes. sha256(body) must equal the item's sha256,
                                            else 400. Save under settings.files_dir (never in git).

Rules: never log descriptions, phone numbers or files. Store every sha256 seal.
Done when: a report sent from the app shows "Sent" with a case code.
"""
from fastapi import APIRouter, Request

from app.models import ReportContactIn, ReportIn
from app.stubs import not_built

router = APIRouter(prefix="/api/reports", tags=["Reports (Tsio)"])


@router.post("")
def create_report(body: ReportIn):
    not_built("Tsio")


@router.post("/{report_id}/contact")
def add_contact(report_id: str, body: ReportContactIn):
    not_built("Tsio")


@router.post("/{report_id}/files/{item_id}")
async def upload_file(report_id: str, item_id: str, request: Request):
    # data = await request.body()  → check hashlib.sha256(data).hexdigest() == the item's sha256
    not_built("Tsio")
