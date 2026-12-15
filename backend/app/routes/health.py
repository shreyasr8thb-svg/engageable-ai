"""Health and system catalog endpoints."""

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database.session import get_db
from app.models.entities import Activity, LearningObjective

router = APIRouter(prefix="/api", tags=["health"])


@router.get("/health")
def health_check(db: Session = Depends(get_db)):
    settings = get_settings()
    db.execute(text("SELECT 1"))
    return {
        "status": "ok",
        "app": settings.app_name,
        "version": settings.app_version,
        "database": settings.database_backend_label,
        "supabase_configured": settings.database_backend_label == "supabase_postgres" or bool(settings.supabase_url),
        "prototype_disclaimer": "Educational and therapy-support prototype; requires clinical validation and security review before real-world deployment.",
    }


@router.get("/catalog/objectives")
def list_learning_objectives(db: Session = Depends(get_db)):
    rows = db.query(LearningObjective).all()
    return [
        {
            "id": r.id,
            "code": r.code,
            "title": r.title,
            "domain": r.domain,
            "description": r.description,
            "target_skills": r.target_skills,
            "default_activity_types": r.default_activity_types,
        }
        for r in rows
    ]


@router.get("/catalog/activities")
def list_activities(db: Session = Depends(get_db)):
    rows = db.query(Activity).all()
    return [
        {
            "id": r.id,
            "activity_type": r.activity_type,
            "title": r.title,
            "domain": r.domain,
            "description": r.description,
            "supported_objectives": r.supported_objectives,
            "config_schema": r.config_schema,
        }
        for r in rows
    ]
