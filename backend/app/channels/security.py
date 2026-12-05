"""PIN hashing and webhook request helpers."""

import hashlib
import hmac
import json
import os
import secrets
from typing import Optional
from urllib.parse import parse_qsl

from fastapi import Header, HTTPException, Request

_ITERATIONS = 200_000


def hash_pin(pin: str) -> str:
    """Salted PBKDF2 hash, stored as 'iterations$salt_hex$hash_hex'."""
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", pin.encode(), salt, _ITERATIONS)
    return f"{_ITERATIONS}${salt.hex()}${digest.hex()}"


def verify_pin(pin: str, stored: str) -> bool:
    try:
        iterations, salt_hex, hash_hex = stored.split("$")
        digest = hashlib.pbkdf2_hmac(
            "sha256", pin.encode(), bytes.fromhex(salt_hex), int(iterations)
        )
    except ValueError:
        return False
    return hmac.compare_digest(digest.hex(), hash_hex)


def require_webhook_secret(x_webhook_secret: Optional[str] = Header(default=None)) -> None:
    """Enforced only when CHANNELS_WEBHOOK_SECRET is set."""
    expected = os.getenv("CHANNELS_WEBHOOK_SECRET")
    if expected and not hmac.compare_digest(
        (x_webhook_secret or "").encode(), expected.encode()
    ):
        raise HTTPException(status_code=401, detail="Bad webhook secret")


async def read_fields(request: Request) -> dict[str, str]:
    """Read a urlencoded form (what Africa's Talking posts) or a JSON object."""
    body = (await request.body()).decode("utf-8", errors="replace")
    if "application/json" in request.headers.get("content-type", ""):
        try:
            data = json.loads(body or "{}")
        except json.JSONDecodeError:
            raise HTTPException(status_code=422, detail="Invalid JSON")
        if not isinstance(data, dict):
            raise HTTPException(status_code=422, detail="Expected a JSON object")
        return {str(k): str(v) for k, v in data.items() if v is not None}
    return dict(parse_qsl(body, keep_blank_values=True))
