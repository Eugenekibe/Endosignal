import os
from sqlalchemy.orm import Session
from app.models import Assessment
from app.schemas import AssessmentResult
from app.services.rules import check_red_flags
from app.services.refcode import unique_ref_code

MODEL_AVAILABLE = os.path.exists(
    os.path.join(os.path.dirname(__file__), "..", "..", "endosignal_lr.joblib")
)

ADVICE = {
    "urgent": "Some of your answers need urgent attention. Please go to the nearest health facility today. This is not a diagnosis.",
    "high": "Your symptom pattern suggests a gynaecology assessment. Take your report to a clinician. This is not a diagnosis.",
    "moderate": "Some of your symptoms are worth discussing with a clinician. Take your report to your next visit. This is not a diagnosis.",
    "low": "Your answers do not suggest an urgent pattern, but if pain affects your life, see a clinician. This is not a diagnosis.",
}

BASE_SUGGESTIONS = {
    "urgent": ["Assess same day: consider ectopic pregnancy, pelvic infection or haemorrhage as indicated"],
    "high": ["Consider gynaecology referral", "Consider pelvic ultrasound"],
    "moderate": ["Review symptom diary over 2–3 cycles", "Consider trial of first-line pain management"],
    "low": [],
}

FACTOR_SUGGESTIONS = {
    "pain_passing_urine_or_stool": "Ask about bowel/bladder involvement",
    "infertility": "Discuss fertility concerns and referral options",
    "disabling_period_pain": "Assess impact on quality of life and work",
}


def _level(prob: float) -> str:
    if prob < 0.35:
        return "low"
    if prob < 0.60:
        return "moderate"
    return "high"


def run_assessment(
    db: Session,
    channel: str,
    answers: dict,
    red_flags: dict,
    phone: str | None = None,
) -> AssessmentResult:
    urgent, urgent_reasons = check_red_flags(red_flags)

    if urgent:
        level = "urgent"
        probability = None
        top_factors = []
    else:
        if MODEL_AVAILABLE:
            from app.services.ml import predict
            probability, top_factors = predict(answers)
        else:
            # Fallback heuristic when model not yet trained
            score = (
                answers.get("chronic_pain_level", 0) / 10 * 0.3
                + answers.get("disabling_period_pain", 0) * 0.2
                + answers.get("pelvic_pain_between_periods", 0) * 0.15
                + answers.get("pain_during_sex", 0) * 0.1
                + answers.get("family_history", 0) * 0.1
                + answers.get("infertility", 0) * 0.1
                + answers.get("pain_passing_urine_or_stool", 0) * 0.05
            )
            probability = round(min(score, 0.99), 4)
            top_factors = []
        level = _level(probability)

    suggestions = list(BASE_SUGGESTIONS[level])
    for factor in top_factors:
        extra = FACTOR_SUGGESTIONS.get(factor["feature"])
        if extra and extra not in suggestions:
            suggestions.append(extra)

    ref_code = unique_ref_code(db)
    row = Assessment(
        ref_code=ref_code,
        channel=channel,
        answers=answers,
        red_flags=red_flags,
        urgent=urgent,
        urgent_reasons=urgent_reasons,
        level=level,
        probability=probability,
        top_factors=top_factors,
        advice=ADVICE[level],
        clinician_suggestions=suggestions,
        status="new",
        phone=phone,  # never returned by API
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return _to_result(row)


def _to_result(row: Assessment) -> AssessmentResult:
    return AssessmentResult(
        ref_code=row.ref_code,
        channel=row.channel,
        created_at=row.created_at,
        urgent=row.urgent,
        urgent_reasons=row.urgent_reasons,
        level=row.level,
        probability=row.probability,
        top_factors=row.top_factors,
        advice=row.advice,
        clinician_suggestions=row.clinician_suggestions,
        answers=row.answers,
        red_flags=row.red_flags,
        status=row.status,
    )
