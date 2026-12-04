"""Throwaway server for solo testing. DELETE THIS FILE AT MERGE.

Run from the backend/ folder:  python -m app.channels.dev_server
"""

import logging

import uvicorn
from fastapi import FastAPI

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")

from app.channels import sms, ussd  # noqa: E402  (after logging, to see stub warnings)

app = FastAPI(title="ENDOSIGNAL channels (dev only)")
app.include_router(ussd.router, prefix="/api/channels/ussd")
app.include_router(sms.router, prefix="/api/channels/sms")

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
