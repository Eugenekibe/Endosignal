from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, Float, Integer, String, JSON
from app.db import Base


class Assessment(Base):
    __tablename__ = "assessments"

    id = Column(Integer, primary_key=True, index=True)
    ref_code = Column(String, unique=True, index=True, nullable=False)
    channel = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    answers = Column(JSON, nullable=False)
    red_flags = Column(JSON, nullable=False)
    urgent = Column(Boolean, nullable=False)
    urgent_reasons = Column(JSON, nullable=False)
    level = Column(String, nullable=False)
    probability = Column(Float, nullable=True)
    top_factors = Column(JSON, nullable=False)
    advice = Column(String, nullable=False)
    clinician_suggestions = Column(JSON, nullable=False)
    status = Column(String, default="new", nullable=False)
    phone = Column(String, nullable=True)  # never returned by API
