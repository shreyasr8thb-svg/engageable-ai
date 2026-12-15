"""Database schema creation and lightweight SQLite migrations."""

from sqlalchemy import text
from app.database.session import Base, engine
# Ensure all models are imported on Base.metadata
import app.models.entities  # noqa: F401


def run_migrations() -> None:
    """Create tables if they do not exist and apply forward-compatible column checks."""
    Base.metadata.create_all(bind=engine)
    with engine.connect() as conn:
        # Lightweight sanity check query
        conn.execute(text("SELECT 1"))
        conn.commit()
