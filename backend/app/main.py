import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.db import engine
from app.models import Base
from app.routers import public, clinician

logger = logging.getLogger("endosignal")

sms_loaded = False
ussd_loaded = False


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables
    Base.metadata.create_all(bind=engine)

    # Pre-load ML model if available (suppress errors so app always starts)
    try:
        from app.services.ml import _load
        _load()
        logger.info("ML model loaded.")
    except Exception as e:
        logger.warning(f"ML model not loaded (run train.py first): {e}")

    yield


app = FastAPI(title="ENDOSIGNAL API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Public routes
app.include_router(public.router, prefix="/api")

# Clinician routes
app.include_router(clinician.router, prefix="/api/clinician")

# Channel plug-ins (owned by USSD/SMS developer)
if settings.USSD_ENABLED:
    try:
        from app.channels.ussd import router as ussd_router
        app.include_router(ussd_router, prefix="/api/channels/ussd")
        ussd_loaded = True
        logger.info("USSD channel router loaded.")
    except Exception as e:
        logger.warning(f"USSD channel router not loaded: {e}")

if settings.SMS_ENABLED:
    try:
        from app.channels.sms import router as sms_router
        app.include_router(sms_router, prefix="/api/channels/sms")
        sms_loaded = True
        logger.info("SMS channel router loaded.")
    except Exception as e:
        logger.warning(f"SMS channel router not loaded: {e}")

# Update config flags based on actual load status
public.set_config_flags(
    sms=settings.SMS_ENABLED and sms_loaded,
    ussd=settings.USSD_ENABLED and ussd_loaded,
)
