"""AI Orchestrator combining live Grok/Gemini AI with strict validation and offline adaptive fallback."""

from typing import Any, Dict, List, Optional, Tuple
from sqlalchemy.orm import Session

from app.adaptive_engine.planner import build_offline_session_plan
from app.adaptive_engine.policy import select_offline_next_question
from app.ai.gemini_client import call_gemini_json
from app.ai.grok_client import call_grok_json
from app.ai.prompts import build_next_question_user_prompt, build_session_plan_prompt
from app.ai.safety_validator import validate_ai_next_question
from app.config import get_settings
from app.models.entities import AIConfiguration, ChildProfile, LearningObjective, QuestionAttempt, SessionPlan, TherapySession
from app.schemas.ai_schemas import NextQuestionPayload


def _effective_provider(session_mode: str, ai_cfg: Optional[AIConfiguration]) -> str:
    settings = get_settings()
    if not settings.ai_enabled or (ai_cfg and not ai_cfg.ai_enabled):
        return "offline"
    if session_mode == "offline_adaptive":
        return "offline"
    if session_mode == "simulated_replay":
        return "offline"
    if session_mode in {"grok", "gemini"}:
        return session_mode
    return ai_cfg.active_provider if ai_cfg else settings.ai_provider


async def generate_next_question(
    db: Session,
    session: TherapySession,
    plan: Optional[SessionPlan],
    child: Optional[ChildProfile],
    attempts: List[QuestionAttempt],
    override_activity_type: Optional[str] = None,
    override_difficulty: Optional[int] = None,
) -> Tuple[NextQuestionPayload, Dict[str, Any]]:
    """Generate or select the next adaptive question with strict validation & resilient fallback."""
    # Always compute deterministic adaptive signals + offline fallback candidate first
    offline_payload, adaptive_state = select_offline_next_question(
        session=session,
        plan=plan,
        child=child,
        attempts=attempts,
        override_activity_type=override_activity_type,
        override_difficulty=override_difficulty,
    )

    ai_cfg = db.get(AIConfiguration, "default")
    settings = get_settings()
    provider = _effective_provider(session.mode, ai_cfg)

    # For the first baseline prompt or explicit offline/simulated modes, return deterministic bank immediately
    if provider == "offline":
        return offline_payload, adaptive_state

    # Check if selected provider actually has credentials configured
    if provider == "grok" and not settings.grok_api_key:
        offline_payload.fallbackUsed = True
        offline_payload.fallbackReason = "Grok API key not configured; using Offline Adaptive Mode."
        return offline_payload, adaptive_state
    if provider == "gemini" and not settings.gemini_api_key:
        offline_payload.fallbackUsed = True
        offline_payload.fallbackReason = "Gemini API key not configured; using Offline Adaptive Mode."
        return offline_payload, adaptive_state

    approved_objectives = [session.active_objective_id]
    if plan and plan.secondary_objective_ids and len(attempts) >= 3:
        approved_objectives.extend(plan.secondary_objective_ids)

    permitted_activities = (
        [override_activity_type]
        if override_activity_type
        else (list(plan.permitted_question_types) if plan and plan.permitted_question_types else [offline_payload.activityType])
    )
    min_diff = child.min_difficulty if child else 1
    max_diff = plan.max_difficulty if plan else (child.max_difficulty if child else 4)

    # Privacy-safe minimal context (no child name, no identifiers, no raw media)
    recent_summary = [
        {
            "questionId": a.question_id,
            "activityType": a.activity_type,
            "correctness": a.correctness,
            "assistanceLevel": a.assistance_level,
            "responseTimeMs": a.response_time_ms,
            "presentationFormat": a.presentation_format,
        }
        for a in attempts[-5:]
    ]
    context = {
        "approved_objectives": approved_objectives,
        "primary_objective_id": session.active_objective_id,
        "target_skill": offline_payload.skillId,
        "permitted_activity_types": permitted_activities,
        "current_difficulty": adaptive_state["new_difficulty"],
        "min_difficulty": min_diff,
        "max_difficulty": max_diff,
        "recommended_assistance_level": adaptive_state["new_assistance"],
        "recommended_strategy": adaptive_state["strategy"],
        "hypothesis_to_test": adaptive_state["hypothesis"],
        "teaching_language": session.teaching_language,
        "child_approved_interests": list(child.interests if child else ["animals"]),
        "accessibility_preferences": child.accessibility_requirements if child else {},
        "recent_attempts_summary": recent_summary,
        "avoid_repeating_question_ids": adaptive_state["used_question_ids"][-4:],
    }

    prompt = build_next_question_user_prompt(context)
    timeout_s = ai_cfg.timeout_seconds if ai_cfg else settings.ai_timeout_seconds
    retries = ai_cfg.max_retries if ai_cfg else settings.ai_max_retries

    last_error = ""
    for _ in range(max(1, retries + 1)):
        try:
            if provider == "grok":
                raw = await call_grok_json(
                    prompt,
                    model_override=ai_cfg.grok_model if ai_cfg else None,
                    timeout_seconds=timeout_s,
                )
                source_tag = "grok_ai"
            else:
                raw = await call_gemini_json(
                    prompt,
                    model_override=ai_cfg.gemini_model if ai_cfg else None,
                    timeout_seconds=timeout_s,
                )
                source_tag = "gemini_ai"

            validated, val_err = validate_ai_next_question(
                raw_data=raw,
                approved_objectives=approved_objectives,
                permitted_activities=permitted_activities,
                min_difficulty=min_diff,
                max_difficulty=max_diff,
                avoid_question_ids=adaptive_state["used_question_ids"],
            )
            if validated:
                validated.generationSource = source_tag  # type: ignore[assignment]
                validated.fallbackUsed = False
                return validated, adaptive_state
            last_error = val_err or "Validation rejected AI output"
        except Exception as exc:
            last_error = str(exc)[:180]

    # Resilient fallback to deterministic adaptive question bank
    offline_payload.fallbackUsed = True
    offline_payload.fallbackReason = f"{provider.title()} AI unavailable or rejected ({last_error}); safely switched to Offline Adaptive Mode."
    return offline_payload, adaptive_state


async def generate_session_plan_with_ai(
    db: Session,
    child: ChildProfile,
    goal_text: str,
    template_id: Optional[str] = None,
    duration_minutes: int = 15,
    num_activities: int = 5,
    starting_difficulty: int = 1,
    max_difficulty: int = 3,
    teaching_language: Optional[str] = None,
    permitted_question_types: Optional[List[str]] = None,
    processing_time_seconds: int = 15,
    worksheet_text: Optional[str] = None,
) -> Dict[str, Any]:
    """Generate a structured session plan via live AI (if enabled & working) or offline planner fallback."""
    offline_plan = build_offline_session_plan(
        child=child,
        goal_text=goal_text,
        template_id=template_id,
        duration_minutes=duration_minutes,
        num_activities=num_activities,
        starting_difficulty=starting_difficulty,
        max_difficulty=max_difficulty,
        teaching_language=teaching_language,
        permitted_question_types=permitted_question_types,
        processing_time_seconds=processing_time_seconds,
        worksheet_text=worksheet_text,
    )

    ai_cfg = db.get(AIConfiguration, "default")
    settings = get_settings()
    provider = _effective_provider(ai_cfg.active_provider if ai_cfg else settings.ai_provider, ai_cfg)
    if provider == "offline":
        return offline_plan

    approved_obj_ids = [row.id for row in db.query(LearningObjective).all()]
    prompt = build_session_plan_prompt(
        natural_language_goal=goal_text,
        child_interests=list(child.interests or ["animals"]),
        language=offline_plan["teaching_language"],
        num_activities=num_activities,
        starting_difficulty=starting_difficulty,
        max_difficulty=max_difficulty,
        approved_objectives=approved_obj_ids,
        worksheet_text=worksheet_text or "",
    )

    try:
        if provider == "grok" and settings.grok_api_key:
            raw = await call_grok_json(prompt, timeout_seconds=ai_cfg.timeout_seconds if ai_cfg else 12.0)
            source = "grok_ai"
        elif provider == "gemini" and settings.gemini_api_key:
            raw = await call_gemini_json(prompt, timeout_seconds=ai_cfg.timeout_seconds if ai_cfg else 12.0)
            source = "gemini_ai"
        else:
            return offline_plan

        if raw.get("primary_objective_id") in approved_obj_ids and isinstance(raw.get("planned_steps"), list) and raw["planned_steps"]:
            offline_plan["title"] = str(raw.get("title") or offline_plan["title"])[:180]
            offline_plan["primary_objective_id"] = template_id or raw["primary_objective_id"]
            offline_plan["secondary_objective_ids"] = [
                s for s in (raw.get("secondary_objective_ids") or []) if s in approved_obj_ids
            ][:2]
            if not permitted_question_types and isinstance(raw.get("permitted_question_types"), list):
                valid_acts = {
                    "emotion_explorer",
                    "social_story",
                    "memory_match",
                    "drag_drop",
                    "routine_sequencing",
                    "voice_conversation",
                    "object_recognition",
                    "picture_communication",
                    "virtual_social_scenario",
                    "therapist_real_world",
                }
                filtered = [a for a in raw["permitted_question_types"] if a in valid_acts]
                if filtered:
                    offline_plan["permitted_question_types"] = filtered
            offline_plan["planned_steps"] = raw["planned_steps"][:num_activities]
            offline_plan["ai_generation_source"] = source
            return offline_plan
    except Exception:
        pass

    return offline_plan
