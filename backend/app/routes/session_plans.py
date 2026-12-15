"""Smart session plans CRUD and AI/offline natural-language plan generation."""

from typing import Any, Dict, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.ai.orchestrator import generate_session_plan_with_ai
from app.database.session import get_db
from app.models.entities import ChildProfile, SessionPlan
from app.schemas.sessions import SessionPlanCreate, SessionPlanGenerateRequest

router = APIRouter(prefix="/api/session-plans", tags=["session-plans"])


def _serialize_plan(p: SessionPlan) -> Dict[str, Any]:
    return {
        "id": p.id,
        "child_id": p.child_id,
        "therapist_id": p.therapist_id,
        "title": p.title,
        "natural_language_goal": p.natural_language_goal,
        "primary_objective_id": p.primary_objective_id,
        "secondary_objective_ids": p.secondary_objective_ids,
        "duration_minutes": p.duration_minutes,
        "num_activities": p.num_activities,
        "starting_difficulty": p.starting_difficulty,
        "max_difficulty": p.max_difficulty,
        "teaching_language": p.teaching_language,
        "communication_methods": p.communication_methods,
        "permitted_question_types": p.permitted_question_types,
        "permitted_assistance_methods": p.permitted_assistance_methods,
        "child_interests": p.child_interests,
        "processing_time_seconds": p.processing_time_seconds,
        "break_interval_questions": p.break_interval_questions,
        "animation_enabled": p.animation_enabled,
        "audio_enabled": p.audio_enabled,
        "mascot_enabled": p.mascot_enabled,
        "rewards_enabled": p.rewards_enabled,
        "adaptive_thresholds": p.adaptive_thresholds,
        "planned_steps": p.planned_steps,
        "status": p.status,
        "ai_generation_source": p.ai_generation_source,
        "is_template": p.is_template,
        "created_at": p.created_at.isoformat(),
    }


@router.get("")
def list_plans(child_id: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(SessionPlan)
    if child_id:
        q = q.filter(SessionPlan.child_id == child_id)
    plans = q.order_by(SessionPlan.created_at.desc()).all()
    return [_serialize_plan(p) for p in plans]


@router.get("/{plan_id}")
def get_plan(plan_id: str, db: Session = Depends(get_db)):
    plan = db.get(SessionPlan, plan_id)
    if not plan:
        raise HTTPException(status_code=404, detail="Session plan not found")
    return _serialize_plan(plan)


@router.post("", status_code=201)
def create_plan(req: SessionPlanCreate, db: Session = Depends(get_db)):
    child = db.get(ChildProfile, req.child_id)
    if not child:
        raise HTTPException(status_code=404, detail="Child profile not found")
    plan = SessionPlan(**req.model_dump())
    db.add(plan)
    db.commit()
    db.refresh(plan)
    return _serialize_plan(plan)


@router.put("/{plan_id}")
def update_plan(plan_id: str, updates: Dict[str, Any], db: Session = Depends(get_db)):
    plan = db.get(SessionPlan, plan_id)
    if not plan:
        raise HTTPException(status_code=404, detail="Session plan not found")
    allowed = {
        "title",
        "natural_language_goal",
        "primary_objective_id",
        "secondary_objective_ids",
        "duration_minutes",
        "num_activities",
        "starting_difficulty",
        "max_difficulty",
        "teaching_language",
        "communication_methods",
        "permitted_question_types",
        "permitted_assistance_methods",
        "child_interests",
        "processing_time_seconds",
        "break_interval_questions",
        "animation_enabled",
        "audio_enabled",
        "mascot_enabled",
        "rewards_enabled",
        "adaptive_thresholds",
        "planned_steps",
        "status",
        "is_template",
    }
    for k, v in updates.items():
        if k in allowed:
            setattr(plan, k, v)
    db.commit()
    db.refresh(plan)
    return _serialize_plan(plan)


@router.post("/generate", status_code=201)
async def generate_plan(req: SessionPlanGenerateRequest, db: Session = Depends(get_db)):
    child = db.get(ChildProfile, req.child_id)
    if not child:
        raise HTTPException(status_code=404, detail="Child profile not found")

    generated = await generate_session_plan_with_ai(
        db=db,
        child=child,
        goal_text=req.natural_language_goal,
        template_id=req.template_id,
        duration_minutes=req.duration_minutes,
        num_activities=req.num_activities,
        starting_difficulty=req.starting_difficulty,
        max_difficulty=req.max_difficulty,
        teaching_language=req.teaching_language,
        permitted_question_types=req.permitted_question_types,
        processing_time_seconds=req.processing_time_seconds,
        worksheet_text=req.worksheet_text,
    )
    plan = SessionPlan(child_id=child.id, **generated)
    db.add(plan)
    db.commit()
    db.refresh(plan)
    return _serialize_plan(plan)
