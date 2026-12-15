"""Application configuration loaded safely from environment variables."""

from functools import lru_cache
import os
from pathlib import Path
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


ROOT_DIR = Path(__file__).resolve().parents[2]
BACKEND_DIR = Path(__file__).resolve().parents[1]


class Settings(BaseSettings):
    app_name: str = "EngageAble AI"
    app_version: str = "1.0.0"
    environment: str = "development"

    # AI Provider configuration (server-side only; never sent to frontend)
    ai_provider: str = "gemini"  # gemini | grok | offline
    ai_enabled: bool = True
    ai_timeout_seconds: float = 12.0
    ai_max_retries: int = 1

    grok_api_key: str = ""
    grok_model: str = "grok-3-mini"
    grok_api_url: str = "https://api.x.ai/v1/chat/completions"

    gemini_api_key: str = ""
    gemini_model: str = "gemini-3-flash-preview"

    # Database & Security (Supports Supabase PostgreSQL or local SQLite)
    database_url: str = ""
    supabase_url: str = ""
    supabase_anon_key: str = ""
    auth_secret: str = "engageable-ai-local-secret-change-me"
    token_expire_minutes: int = 480
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    # Optional Cloud Integration
    firebase_project_id: str = ""
    firebase_client_email: str = ""
    firebase_private_key: str = ""

    model_config = SettingsConfigDict(
        env_file=[str(ROOT_DIR / ".env"), str(BACKEND_DIR / ".env")],
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def effective_database_url(self) -> str:
        raw = (self.database_url or "").strip()
        if not raw:
            # On Vercel serverless read-only filesystem, use /tmp SQLite if Supabase DATABASE_URL is not yet configured
            if os.environ.get("VERCEL"):
                return "sqlite:////tmp/engageable_ai.db"
            return f"sqlite:///{(BACKEND_DIR / 'engageable_ai.db').as_posix()}"

        if raw.startswith("postgres://"):
            raw = raw.replace("postgres://", "postgresql+psycopg://", 1)
        elif raw.startswith("postgresql://") and "+psycopg" not in raw:
            raw = raw.replace("postgresql://", "postgresql+psycopg://", 1)

        if "supabase" in raw and "sslmode=" not in raw:
            sep = "&" if "?" in raw else "?"
            raw = f"{raw}{sep}sslmode=require"
        return raw

    @property
    def database_backend_label(self) -> str:
        url = self.effective_database_url
        if "supabase" in url:
            return "supabase_postgres"
        if url.startswith("postgresql"):
            return "postgres"
        if "/tmp/" in url:
            return "sqlite_vercel_tmp"
        return "sqlite_local"

    @property
    def cors_origin_list(self) -> List[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def firebase_configured(self) -> bool:
        return bool(self.firebase_project_id and self.firebase_client_email and self.firebase_private_key)


@lru_cache
def get_settings() -> Settings:
    return Settings()
