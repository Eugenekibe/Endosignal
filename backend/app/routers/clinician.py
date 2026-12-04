from fastapi import APIRouter, Depends, HTTPException, Header, Query
from sqlalchemy.orm import Session
from sqlalchemy import case, nullslast
from app.db import get_db
from app.models import Assessment
from app.schemas import AssessmentResult, StatusUpdate
from app.services.assessment import _to_result
from app.config import settings

router = APIRouter()


def require_clinician(x_clinician_key: str = Header(...)):
    if x_clinician_key != settings.CLINICIAN_KEY:
        raise HTTPException(status_code=401, detail="Invalid clinician key")


@router.get("/queue", response_model=list[AssessmentResult])
def get_queue(
    status: str | None = Query(None),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    _: None = Depends(require_clinician),
):
    q = db.query(Assessment)
    if status:
        q = q.filter(Assessment.status == status)

    # urgent first, then probability desc (nulls last), then newest
    q = q.order_by(
        case((Assessment.urgent == True, 0), else_=1),
        nullslast(Assessment.probability.desc()),
        Assessment.created_at.desc(),
    ).limit(limit)

    return [_to_result(row) for row in q.all()]


@router.patch("/assessments/{ref_code}", response_model=AssessmentResult)
def update_status(
    ref_code: str,
    body: StatusUpdate,
    db: Session = Depends(get_db),
    _: None = Depends(require_clinician),
):
    row = db.query(Assessment).filter(
        Assessment.ref_code == ref_code.upper()
    ).first()
    if not row:
        raise HTTPException(status_code=404, detail="Assessment not found")
    row.status = body.status
    db.commit()
    db.refresh(row)
    return _to_result(row)
