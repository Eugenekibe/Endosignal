from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, field_validator


class Answers(BaseModel):
    age: int = Field(..., ge=18, le=49)
    chronic_pain_level: float = Field(..., ge=0, le=10)
    irregular_periods: int = Field(..., ge=0, le=1)
    infertility: int = Field(..., ge=0, le=1)
    hormone_abnormality: int = Field(..., ge=0, le=1)
    disabling_period_pain: int = Field(..., ge=0, le=1)
    pelvic_pain_between_periods: int = Field(..., ge=0, le=1)
    heavy_bleeding: int = Field(..., ge=0, le=1)
    pain_during_sex: int = Field(..., ge=0, le=1)
    pain_passing_urine_or_stool: int = Field(..., ge=0, le=1)
    bloating_or_nausea: int = Field(..., ge=0, le=1)
    family_history: int = Field(..., ge=0, le=1)
    days_missed_per_month: int = Field(..., ge=0, le=31)


class RedFlags(BaseModel):
    sudden_severe_pain: bool = False
    missed_period_with_pain: bool = False
    fever_with_pelvic_pain: bool = False
    heavy_bleeding_with_dizziness: bool = False


class AssessmentRequest(BaseModel):
    channel: str = Field(..., pattern="^(web|ussd)$")
    answers: Answers
    red_flags: RedFlags = Field(default_factory=RedFlags)


class TopFactor(BaseModel):
    feature: str
    label: str
    impact: float


class AssessmentResult(BaseModel):
    ref_code: str
    channel: str
    created_at: datetime
    urgent: bool
    urgent_reasons: list[str]
    level: str
    probability: Optional[float]
    top_factors: list[TopFactor]
    advice: str
    clinician_suggestions: list[str]
    answers: dict
    red_flags: dict
    status: str

    model_config = {"from_attributes": True}


class StatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(new|reviewed|referred)$")
