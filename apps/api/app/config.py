import base64
import binascii

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Read from environment variables or apps/api/.env (never commit .env)."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/zutro"
    # 32+ random bytes, base64. Every event and ticket key is derived from it. Server only!
    qr_master_key: str = ""
    # Comma-separated list of website origins allowed to call the API
    cors_origins: str = "http://localhost:3000"
    environment: str = "development"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


def check_production_settings(s: Settings) -> None:
    """Refuse to start with a missing or short ticket key: anyone could then make valid tickets."""
    if s.environment != "production":
        return
    try:
        key = base64.b64decode(s.qr_master_key, validate=True)
    except (binascii.Error, ValueError):
        key = b""
    if len(key) < 32:
        raise RuntimeError("QR_MASTER_KEY must be 32+ random bytes: openssl rand -base64 32")


settings = Settings()
