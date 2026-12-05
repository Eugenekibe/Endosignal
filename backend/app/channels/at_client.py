"""Africa's Talking wrapper (SANDBOX only) and phone number helpers."""

import logging
import os
import re
from typing import Any, Optional

logger = logging.getLogger("endosignal.channels")

_sms_service: Any = None


def normalise_phone(raw: Optional[str]) -> Optional[str]:
    """Return a Kenyan mobile number as +2547XXXXXXXX / +2541XXXXXXXX, or None."""
    digits = re.sub(r"\D", "", raw or "")
    if len(digits) == 10 and digits.startswith("0"):
        digits = "254" + digits[1:]
    elif len(digits) == 9:
        digits = "254" + digits
    if re.fullmatch(r"254[17]\d{8}", digits):
        return "+" + digits
    return None


def mask_phone(phone: Optional[str]) -> str:
    """Only the last 3 digits may ever appear in logs."""
    return "***" + (phone or "")[-3:]


def ussd_code() -> str:
    """The code patients dial, as shown in SMS texts."""
    return os.getenv("USSD_SERVICE_CODE") or "*XXX#"


def _get_sms_service() -> Any:
    """Initialise the SDK on first use so a missing key never breaks app start-up."""
    global _sms_service
    if _sms_service is None:
        api_key = os.getenv("AT_API_KEY")
        if not api_key:
            return None
        username = os.getenv("AT_USERNAME", "sandbox")
        if username != "sandbox":
            # This build must never send live (billable) messages.
            raise RuntimeError("AT_USERNAME must be 'sandbox'")
        import africastalking

        africastalking.initialize(username, api_key)
        _sms_service = africastalking.SMS
    return _sms_service


def send_sms(phone: str, message: str, from_: Optional[str] = None) -> dict:
    """Send one SMS. Never raises; returns {"status": "sent" | "skipped" | "error"}."""
    sender = from_ or os.getenv("AT_SHORTCODE") or None
    try:
        service = _get_sms_service()
        if service is None:
            logger.warning("SMS to %s skipped: AT_API_KEY is not set", mask_phone(phone))
            return {"status": "skipped"}
        response = service.send(message, [phone], sender_id=sender)
        recipients = response.get("SMSMessageData", {}).get("Recipients", [])
        # 100 = processed, 101 = sent, 102 = queued
        if not recipients or recipients[0].get("statusCode") not in (100, 101, 102):
            logger.error("SMS to %s was rejected by Africa's Talking", mask_phone(phone))
            return {"status": "error", "response": response}
        logger.info("SMS sent to %s", mask_phone(phone))
        return {"status": "sent", "response": response}
    except Exception as exc:  # exception text can contain the number: log the type only
        logger.error("SMS to %s failed: %s", mask_phone(phone), type(exc).__name__)
        return {"status": "error", "error": type(exc).__name__}
