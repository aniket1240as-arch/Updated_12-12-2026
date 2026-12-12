import os
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

_DEV_FALLBACK_KEY = "soilex-enterprise-secure-jwt-key-2026-agro-commodities"


def _parse_bool(val: str) -> bool:
    return str(val).strip().lower() in ("1", "true", "yes", "on")


def _parse_origins() -> list[str]:
    defaults = [
        "https://localhost:3000",
        "https://127.0.0.1:3000",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://localhost:5173",
        "https://127.0.0.1:5173",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://localhost:8000",
        "http://localhost:8000",
    ]
    extra = os.getenv("CORS_ORIGINS", "")
    if extra:
        for item in extra.split(","):
            origin = item.strip()
            if origin and origin != "*" and origin not in defaults:
                defaults.append(origin)
    return defaults


class Settings(BaseSettings):
    model_config = SettingsConfigDict(case_sensitive=True, env_file=".env", extra="ignore")
    PROJECT_NAME: str = "Soliexlifesciences ERP API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"

    ENV: str = os.getenv("ENV", "development").strip().lower()

    # Database Configuration: "duckdb" or "postgres" / "mysql"
    DATABASE_TYPE: str = os.getenv("DATABASE_TYPE", "duckdb")
    DUCKDB_PATH: str = str(DATA_DIR / "soilex.duckdb")
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"duckdb:///{DATA_DIR / 'soilex.duckdb'}")

    # Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", _DEV_FALLBACK_KEY)
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 12  # 12 hours

    # Feature flags (locked down automatically when ENV=production)
    ALLOW_DEMO_SWITCH: bool = _parse_bool(
        os.getenv("ALLOW_DEMO_SWITCH", "false" if os.getenv("ENV", "development").strip().lower() == "production" else "true")
    )
    EXPOSE_DEMO_LOGIN: bool = _parse_bool(
        os.getenv("EXPOSE_DEMO_LOGIN", "false" if os.getenv("ENV", "development").strip().lower() == "production" else "true")
    )

    # Explicit CORS origins (never wildcard '*')
    BACKEND_CORS_ORIGINS: list[str] = _parse_origins()


settings = Settings()

if settings.ENV == "production" and settings.SECRET_KEY == _DEV_FALLBACK_KEY:
    raise RuntimeError("SECRET_KEY environment variable must be configured with a strong secret in production.")
