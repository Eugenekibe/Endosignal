"""TEMPORARY stand-ins until the real backend exists. DELETE THIS FILE AT MERGE.

Nothing here is medical logic: run_assessment returns a FAKE result.
"""

import secrets
from pathlib import Path
from typing import Iterator, Optional

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, declarative_base, sessionmaker

_DB_PATH = Path(__file__).with_name("_dev.db")

Base = declarative_base()
engine = create_engine(f"sqlite:///{_DB_PATH}", connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine, autoflush=False)

# Empty: flows.py then uses its own short question texts.
QUESTIONS: list[dict] = []

_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"


def get_db() -> Iterator[Session]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def run_assessment(
    db: Session, channel: str, answers: dict, red_flags: dict, phone: Optional[str] = None
) -> dict:
    """FAKE assessment for solo testing only."""
    urgent = any(red_flags.values())
    level = "urgent" if urgent else "moderate"
    ref_code = "ES-" + "".join(secrets.choice(_ALPHABET) for _ in range(4))
    return {"ref_code": ref_code, "channel": channel, "urgent": urgent, "level": level}
