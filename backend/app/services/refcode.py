import random
from sqlalchemy.orm import Session
from app.models import Assessment

ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"


def _generate() -> str:
    return "ES-" + "".join(random.choices(ALPHABET, k=4))


def unique_ref_code(db: Session) -> str:
    for _ in range(10):
        code = _generate()
        if not db.query(Assessment).filter(Assessment.ref_code == code).first():
            return code
    raise RuntimeError("Could not generate a unique ref code after 10 attempts")
