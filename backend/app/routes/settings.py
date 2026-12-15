"""Dashboard overview, accessibility settings, and demonstration reset routes."""

from typing import Any, Dict
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.seed import seed_database
from app.database.session import get_db
from app.models.entities import AccessibilitySettings
from app.services.analytics_service import compute_dashboard_overview

router = APIRouter(prefix="/api", tags=["settings-and-dashboard"])


@router.get("/dashboard/overview")
def dashboard_overview(db: Session = Depends(get_db)):
    return compute_dashboard_overview(db)


@router.get("/settings/accessibility")
def get_accessibility(db: Session = Depends(get_db)):
    acc = db.get(AccessibilitySettings, "global")
    if not acc:
        acc = AccessibilitySettings(id="global", scope="global")
        db.add(acc)
        db.commit()
        db.refresh(acc)
    return {
        "id": acc.id,
        "high_contrast": acc.high_contrast,
        "large_targets": acc.large_targets,
        "reduced_motion": acc.reduced_motion,
        "sound_effects": acc.sound_effects,
        "voice_speed": acc.voice_speed,
        "text_size": acc.text_size,
        "simple_language": acc.simple_language,
        "processing_time_seconds": acc.processing_time_seconds,
        "input_mode": acc.input_mode,
        "mascot_enabled": acc.mascot_enabled,
        "rewards_enabled": acc.rewards_enabled,
        "dark_mode": acc.dark_mode,
    }


@router.put("/settings/accessibility")
def update_accessibility(updates: Dict[str, Any], db: Session = Depends(get_db)):
    acc = db.get(AccessibilitySettings, "global")
    if not acc:
        acc = AccessibilitySettings(id="global", scope="global")
        db.add(acc)
    allowed = {
        "high_contrast",
        "large_targets",
        "reduced_motion",
        "sound_effects",
        "voice_speed",
        "text_size",
        "simple_language",
        "processing_time_seconds",
        "input_mode",
        "mascot_enabled",
        "rewards_enabled",
        "dark_mode",
    }
    for k, v in updates.items():
        if k in allowed:
            setattr(acc, k, v)
    db.commit()
    db.refresh(acc)
    return get_accessibility(db)


@router.post("/demo/reset")
def reset_demo(db: Session = Depends(get_db)):
    seed_database(db, force_demo_reset=True)
    return {"reset": True, "message": "Demonstration dataset restored to clean simulated defaults."}
