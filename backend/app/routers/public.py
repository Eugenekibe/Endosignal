from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy.orm import Session
from app.db import get_db
from app.models import Assessment
from app.schemas import AssessmentRequest, AssessmentResult
from app.questions import QUESTIONS
from app.services.assessment import run_assessment, _to_result
from app.services.report import build_pdf

router = APIRouter()

# Populated by main.py after channel routers are loaded
_config_flags: dict = {"sms_enabled": False, "ussd_enabled": False}


def set_config_flags(sms: bool, ussd: bool):
    _config_flags["sms_enabled"] = sms
    _config_flags["ussd_enabled"] = ussd


@router.get("/health")
def health():
    return {"status": "ok"}


@router.get("/config")
def config():
    return _config_flags


@router.get("/questions")
def questions():
    return QUESTIONS


@router.post("/assessments", status_code=201, response_model=AssessmentResult)
def create_assessment(body: AssessmentRequest, db: Session = Depends(get_db)):
    return run_assessment(
        db,
        channel=body.channel,
        answers=body.answers.model_dump(),
        red_flags=body.red_flags.model_dump(),
    )


@router.get("/assessments/{ref_code}", response_model=AssessmentResult)
def get_assessment(ref_code: str, db: Session = Depends(get_db)):
    row = db.query(Assessment).filter(
        Assessment.ref_code == ref_code.upper()
    ).first()
    if not row:
        raise HTTPException(status_code=404, detail="Assessment not found")
    return _to_result(row)


@router.get("/assessments/{ref_code}/report.pdf")
def get_report(ref_code: str, db: Session = Depends(get_db)):
    row = db.query(Assessment).filter(
        Assessment.ref_code == ref_code.upper()
    ).first()
    if not row:
        raise HTTPException(status_code=404, detail="Assessment not found")
    pdf_bytes = build_pdf(_to_result(row))
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="endosignal-{ref_code}.pdf"'},
    )
