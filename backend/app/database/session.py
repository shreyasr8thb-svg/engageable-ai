"""SQLAlchemy engine and session management supporting Supabase PostgreSQL and SQLite."""

import threading
from typing import Generator

from sqlalchemy import create_engine, event
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import get_settings


class Base(DeclarativeBase):
    pass


def _build_engine():
    settings = get_settings()
    url = settings.effective_database_url
    is_sqlite = url.startswith("sqlite")
    connect_args = {"check_same_thread": False} if is_sqlite else {}
    kwargs = {"connect_args": connect_args, "future": True}
    if not is_sqlite:
        # Pooler-friendly settings for Supabase Postgres
        kwargs["pool_pre_ping"] = True
        kwargs["pool_recycle"] = 300

    eng = create_engine(url, **kwargs)

    if is_sqlite:
        @event.listens_for(eng, "connect")
        def set_sqlite_pragma(dbapi_connection, _connection_record):
            cursor = dbapi_connection.cursor()
            cursor.execute("PRAGMA foreign_keys=ON")
            cursor.close()

    return eng


engine = _build_engine()
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)

_init_lock = threading.Lock()
_initialized = False


def ensure_database_ready() -> None:
    """Thread-safe one-time schema + demo seed initialization (supports serverless cold starts)."""
    global _initialized
    if _initialized:
        return
    with _init_lock:
        if _initialized:
            return
        from app.database.migrations import run_migrations
        from app.database.seed import seed_database

        run_migrations()
        db = SessionLocal()
        try:
            seed_database(db, force_demo_reset=False)
        finally:
            db.close()
        _initialized = True


def get_db() -> Generator[Session, None, None]:
    ensure_database_ready()
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
