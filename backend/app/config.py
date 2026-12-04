from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./endosignal.db"
    CLINICIAN_KEY: str = "demo123"
    SMS_ENABLED: bool = False
    USSD_ENABLED: bool = False

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
