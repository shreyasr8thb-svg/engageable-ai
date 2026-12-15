"""Session lifecycle, automatic event recording, and multimodal response processing."""

from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from sqlalchemy.orm import Session

from app.adaptive_engine.difficulty_mapper import (
    generate_session_observations,
    update_skill_profile_from_attempt,
)
from app.ai.orchestrator import generate_next_question
from app.models.entities import (
    AdaptationEvent,
    AssistanceEvent,
    ChildProfile,
    QuestionAttempt,
    ResponseRecord,
    Reward,
    SessionEvent,
    SessionPlan,
    TherapySession,
)
from app.schemas.ai_schemas import NextQuestionPayload
from app.schemas.sessions import ChildResponseSubmit, SessionStartRequest, TherapistOverrideRequest
from app.services.report_service import generate_or_refresh_report


def _record_event(
    db: Session,
    session: TherapySession,
    event_type: str,
    source: str = "system",
    evidence_status: str = "measured",
    activity_id: Optional[str] = None,
    question_id: Optional[str] = None,
    metadata: Optional[Dict[str, Any]] = None,
) -> SessionEvent:
    ev = SessionEvent(
        session_id=session.id,
        participant_id=session.participant_id,
        event_type=event_type,
        activity_id=activity_id,
        question_id=question_id,
        source=source,
        evidence_status=evidence_status,
        event_metadata=metadata or {},
    )
    db.add(ev)
    return ev


async def start_learning_session(db: Session, req: SessionStartRequest) -> Dict[str, Any]:
    child = db.get(ChildProfile, req.child_id)
    if not child:
        raise ValueError("Child profile not found")

    plan = db.get(SessionPlan, req.session_plan_id) if req.session_plan_id else None
    objective_id = req.objective_id or (plan.primary_objective_id if plan else (child.learning_objectives[0] if child.learning_objectives else "emotion_recognition"))
    language = req.teaching_language or (plan.teaching_language if plan else child.preferred_language) or "en"

    session = TherapySession(
        session_plan_id=plan.id if plan else None,
        child_id=child.id,
        participant_id=child.participant_id,
        therapist_id=req.therapist_id,
        mode=req.mode,
        status="active",
        active_objective_id=objective_id,
        current_question_index=1,
        current_difficulty=plan.starting_difficulty if plan else child.min_difficulty,
        current_assistance_level=0,
        audio_enabled=req.audio_enabled if plan is None else plan.audio_enabled,
        mascot_enabled=req.mascot_enabled if plan is None else plan.mascot_enabled,
        rewards_enabled=req.rewards_enabled if plan is None else plan.rewards_enabled,
        teaching_language=language,
        is_simulated=(req.mode == "simulated_replay"),
    )
    db.add(session)
    db.flush()

    _record_event(
        db,
        session,
        event_type="session_started",
        source="therapist",
        evidence_status="measured",
        metadata={"mode": session.mode, "objective_id": objective_id, "language": language},
    )

    first_q, state = await generate_next_question(db=db, session=session, plan=plan, child=child, attempts=[])
    session.current_question_json = first_q.model_dump()
    session.current_difficulty = first_q.difficulty
    session.current_assistance_level = first_q.assistanceLevel

    _record_event(
        db,
        session,
        event_type="question_presented",
        source="ai",
        evidence_status="measured",
        activity_id=first_q.activityType,
        question_id=first_q.questionId,
        metadata={"difficulty": first_q.difficulty, "generation_source": first_q.generationSource},
    )
    db.commit()
    db.refresh(session)
    return {
        "session": session,
        "current_question": first_q.model_dump(),
        "adaptive_state": state,
    }


def _evaluate_correctness(
    question_data: Dict[str, Any],
    submission: ChildResponseSubmit,
) -> str:
    if submission.outcome_override:
        return submission.outcome_override

    # Uncertain speech recognition (< 0.62 confidence or empty spoken input) MUST be classified uncertain, never incorrect!
    if submission.response_method == "spoken":
        if submission.speech_confidence is not None and submission.speech_confidence < 0.62:
            return "uncertain"
        if not submission.response_value.strip() or submission.response_value.strip().lower() in {"unclear", "unknown", "[inaudible]"}:
            return "uncertain"

    if submission.response_method == "none" or not submission.response_value.strip():
        return "skipped"

    act_type = question_data.get("activityType", "")
    # Real-world activity is unknown/unverified unless therapist confirms
    if act_type == "therapist_real_world":
        if submission.response_value == "therapist_confirmed" or submission.response_method == "therapist_confirmed":
            return "independent_correct"
        return "not_measurable"

    correct_ans = str(question_data.get("correctAnswer", "")).strip().lower()
    acceptable = [str(a).strip().lower() for a in (question_data.get("acceptableAnswers") or [])]
    val = submission.response_value.strip().lower()

    if correct_ans == "any_appropriate":
        return "assisted_correct" if (submission.hint_used or int(question_data.get("assistanceLevel", 0)) >= 2) else "independent_correct"

    is_match = val == correct_ans or val in acceptable
    if is_match:
        used_support = submission.hint_used or int(question_data.get("assistanceLevel", 0)) >= 2
        return "assisted_correct" if used_support else "independent_correct"

    return "incorrect"


async def record_response_and_adapt(
    db: Session,
    session_id: str,
    submission: ChildResponseSubmit,
    auto_advance: bool = True,
) -> Dict[str, Any]:
    session = db.get(TherapySession, session_id)
    if not session:
        raise ValueError("Session not found")

    if session.status in {"paused", "break", "stopped", "completed"} and submission.outcome_override not in {"break_requested", "stop_requested"}:
        # Respect paused/break/stopped state: do not silently advance while paused/stopped
        return {
            "session": session,
            "blocked": True,
            "reason": f"Session is currently {session.status}; resume before continuing.",
        }

    q_data = dict(session.current_question_json or {})
    if not q_data:
        q_data = {
            "questionId": submission.question_id,
            "objectiveId": session.active_objective_id,
            "skillId": "emotion_identification",
            "activityType": "emotion_explorer",
            "questionText": "",
            "difficulty": session.current_difficulty,
            "assistanceLevel": session.current_assistance_level,
            "correctAnswer": "",
            "acceptableAnswers": [],
            "presentationFormat": "visual_cards",
            "adaptationStrategy": "baseline_start",
            "educationalRationale": "",
            "generationSource": session.mode,
        }

    correctness = _evaluate_correctness(q_data, submission)

    attempt = QuestionAttempt(
        session_id=session.id,
        question_id=submission.question_id or q_data.get("questionId", "unknown"),
        participant_id=session.participant_id,
        objective_id=q_data.get("objectiveId", session.active_objective_id),
        skill_id=q_data.get("skillId", "emotion_identification"),
        activity_type=q_data.get("activityType", "emotion_explorer"),
        presentation_format=q_data.get("presentationFormat", "visual_cards"),
        question_text=q_data.get("questionText", ""),
        difficulty_level=int(q_data.get("difficulty", session.current_difficulty)),
        assistance_level=int(q_data.get("assistanceLevel", session.current_assistance_level)),
        response_value=submission.response_value,
        response_method=submission.response_method,
        response_time_ms=submission.response_time_ms,
        correctness=correctness,
        hint_used=submission.hint_used,
        retry_count=submission.retry_count,
        audio_replayed=submission.audio_replayed,
        ai_adaptation_strategy=q_data.get("adaptationStrategy", "baseline_start"),
        ai_rationale=q_data.get("educationalRationale", ""),
        generation_source=q_data.get("generationSource", session.mode),
    )
    db.add(attempt)
    db.flush()

    db.add(
        ResponseRecord(
            attempt_id=attempt.id,
            session_id=session.id,
            question_id=attempt.question_id,
            participant_id=session.participant_id,
            raw_input=submission.response_value,
            input_method=submission.response_method,
            speech_confidence=submission.speech_confidence,
            outcome_category=correctness,
            response_time_ms=submission.response_time_ms,
            evidence_status="unknown" if correctness == "not_measurable" else "measured",
        )
    )

    _record_event(
        db,
        session,
        event_type="question_response",
        source="child",
        evidence_status="unknown" if correctness == "not_measurable" else "measured",
        activity_id=attempt.activity_type,
        question_id=attempt.question_id,
        metadata={
            "correctness": correctness,
            "response_method": submission.response_method,
            "response_time_ms": submission.response_time_ms,
            "hint_used": submission.hint_used,
            "assistance_level": attempt.assistance_level,
        },
    )

    if submission.hint_used or attempt.assistance_level > 0:
        db.add(
            AssistanceEvent(
                session_id=session.id,
                participant_id=session.participant_id,
                question_id=attempt.question_id,
                assistance_level=max(1, attempt.assistance_level),
                assistance_type="hint_requested" if submission.hint_used else "adaptive_scaffold",
                source="child_request" if submission.hint_used else "ai",
            )
        )

    child = db.get(ChildProfile, session.child_id)
    plan = db.get(SessionPlan, session.session_plan_id) if session.session_plan_id else None

    update_skill_profile_from_attempt(db, session.child_id, session.participant_id, attempt)

    # Gentle effort-based Learning Garden reward (never removed on mistakes!)
    new_reward = None
    if session.rewards_enabled and correctness in {"independent_correct", "assisted_correct", "incorrect", "uncertain"}:
        existing_rewards = db.query(Reward).filter(Reward.session_id == session.id).count()
        if existing_rewards < 12 and (attempt.retry_count == 0):
            cycle = [
                ("flower", "sunflower", "Lovely effort exploring this card!"),
                ("butterfly", "blue_butterfly", "You stayed calm and tried your best!"),
                ("tree", "oak_sprout", "Your learning garden is growing!"),
                ("sticker", "star_sticker", "Thank you for sharing your answer!"),
            ]
            rtype, asset, msg = cycle[existing_rewards % len(cycle)]
            new_reward = Reward(
                child_id=session.child_id,
                session_id=session.id,
                reward_type=rtype,
                asset_id=asset,
                message=msg,
                earned_for="participation",
            )
            db.add(new_reward)

    # Update running duration
    session.duration_seconds = max(
        session.duration_seconds or 0,
        int((datetime.now(timezone.utc) - session.started_at.replace(tzinfo=timezone.utc)).total_seconds()),
    )

    # Handle break / stop immediately without generating next question
    if correctness == "break_requested":
        session.status = "break"
        session.break_count = (session.break_count or 0) + 1
        session.paused_at = datetime.now(timezone.utc)
        _record_event(db, session, event_type="break_requested", source="child")
        db.commit()
        return {
            "session": session,
            "recorded_attempt": {
                "id": attempt.id,
                "correctness": correctness,
                "question_id": attempt.question_id,
            },
            "next_question": None,
            "suggest_break": True,
            "reward": None,
        }

    if correctness == "stop_requested":
        return end_learning_session(db, session.id, stop_reason="child_requested_stop", initiated_by="child")

    next_q_dict = None
    adaptive_state: Dict[str, Any] = {}
    if auto_advance:
        attempts = (
            db.query(QuestionAttempt)
            .filter(QuestionAttempt.session_id == session.id)
            .order_by(QuestionAttempt.presented_at.asc())
            .all()
        )
        next_q, adaptive_state = await generate_next_question(
            db=db, session=session, plan=plan, child=child, attempts=attempts
        )
        prev_diff = session.current_difficulty
        prev_ast = session.current_assistance_level
        session.current_question_json = next_q.model_dump()
        session.current_question_index = (session.current_question_index or 1) + 1
        session.current_difficulty = next_q.difficulty
        session.current_assistance_level = next_q.assistanceLevel

        if (
            next_q.adaptationStrategy != q_data.get("adaptationStrategy")
            or next_q.difficulty != prev_diff
            or next_q.assistanceLevel != prev_ast
        ):
            db.add(
                AdaptationEvent(
                    session_id=session.id,
                    participant_id=session.participant_id,
                    question_id=next_q.questionId,
                    trigger_reason=f"after_{correctness}",
                    previous_strategy=q_data.get("adaptationStrategy", "standard"),
                    new_strategy=next_q.adaptationStrategy,
                    previous_difficulty=prev_diff,
                    new_difficulty=next_q.difficulty,
                    previous_assistance=prev_ast,
                    new_assistance=next_q.assistanceLevel,
                    hypothesis_tested=adaptive_state.get("hypothesis", ""),
                    educational_rationale=next_q.educationalRationale,
                    generation_source=next_q.generationSource,
                )
            )
            _record_event(
                db,
                session,
                event_type="adaptation_applied",
                source="ai",
                question_id=next_q.questionId,
                metadata={
                    "strategy": next_q.adaptationStrategy,
                    "difficulty": next_q.difficulty,
                    "assistance_level": next_q.assistanceLevel,
                    "rationale": next_q.educationalRationale,
                },
            )

        _record_event(
            db,
            session,
            event_type="question_presented",
            source="ai",
            activity_id=next_q.activityType,
            question_id=next_q.questionId,
            metadata={"difficulty": next_q.difficulty, "generation_source": next_q.generationSource},
        )
        next_q_dict = next_q.model_dump()

    db.commit()
    db.refresh(session)

    # Check if session planned activity count reached (still allow continuing or completing gracefully)
    max_planned = plan.num_activities if plan else 6
    attempts_count = db.query(QuestionAttempt).filter(QuestionAttempt.session_id == session.id).count()

    return {
        "session": session,
        "recorded_attempt": {
            "id": attempt.id,
            "correctness": correctness,
            "question_id": attempt.question_id,
            "feedback_explanation": q_data.get("explanation", ""),
        },
        "next_question": next_q_dict,
        "adaptive_state": adaptive_state,
        "suggest_break": adaptive_state.get("suggest_break", False),
        "recommended_complete": attempts_count >= max_planned,
        "reward": (
            {
                "id": new_reward.id,
                "reward_type": new_reward.reward_type,
                "asset_id": new_reward.asset_id,
                "message": new_reward.message,
            }
            if new_reward
            else None
        ),
    }


def pause_learning_session(db: Session, session_id: str, is_break: bool = False) -> TherapySession:
    session = db.get(TherapySession, session_id)
    if not session:
        raise ValueError("Session not found")
    session.status = "break" if is_break else "paused"
    session.paused_at = datetime.now(timezone.utc)
    if is_break:
        session.break_count = (session.break_count or 0) + 1
    _record_event(db, session, event_type="break_requested" if is_break else "session_paused", source="therapist")
    db.commit()
    db.refresh(session)
    return session


def resume_learning_session(db: Session, session_id: str) -> TherapySession:
    session = db.get(TherapySession, session_id)
    if not session:
        raise ValueError("Session not found")
    if session.status in {"paused", "break"}:
        session.status = "active"
        session.paused_at = None
        _record_event(db, session, event_type="session_resumed", source="therapist")
        db.commit()
        db.refresh(session)
    return session


def end_learning_session(
    db: Session,
    session_id: str,
    stop_reason: str = "completed_normally",
    initiated_by: str = "therapist",
) -> Dict[str, Any]:
    session = db.get(TherapySession, session_id)
    if not session:
        raise ValueError("Session not found")

    now = datetime.now(timezone.utc)
    started = session.started_at.replace(tzinfo=timezone.utc) if session.started_at.tzinfo is None else session.started_at
    elapsed = max(session.duration_seconds or 0, int((now - started).total_seconds()))

    session.status = "stopped" if initiated_by == "child" or "stop" in stop_reason else "completed"
    session.stop_reason = stop_reason
    session.ended_at = now
    session.duration_seconds = elapsed

    _record_event(
        db,
        session,
        event_type="session_ended",
        source=initiated_by,
        metadata={"stop_reason": stop_reason, "duration_seconds": elapsed},
    )
    db.commit()

    attempts = db.query(QuestionAttempt).filter(QuestionAttempt.session_id == session.id).all()
    generate_session_observations(db, session.id, session.child_id, session.participant_id, attempts)
    report = generate_or_refresh_report(db, session.id)
    db.refresh(session)
    return {
        "session": session,
        "report_id": report.id,
        "next_question": None,
    }


async def apply_therapist_override(
    db: Session,
    session_id: str,
    override: TherapistOverrideRequest,
) -> Dict[str, Any]:
    session = db.get(TherapySession, session_id)
    if not session:
        raise ValueError("Session not found")

    child = db.get(ChildProfile, session.child_id)
    plan = db.get(SessionPlan, session.session_plan_id) if session.session_plan_id else None
    attempts = db.query(QuestionAttempt).filter(QuestionAttempt.session_id == session.id).all()

    updated_question = None
    if override.action == "toggle_audio" and override.audio_enabled is not None:
        session.audio_enabled = override.audio_enabled
    elif override.action == "confirm_human_prompt":
        session.confirmed_human_prompts = (session.confirmed_human_prompts or 0) + 1
        db.add(
            AssistanceEvent(
                session_id=session.id,
                participant_id=session.participant_id,
                question_id=(session.current_question_json or {}).get("questionId", "manual"),
                assistance_level=2,
                assistance_type="human_prompt_confirmed",
                source="therapist_confirmed",
                evidence_status="therapist_confirmed",
            )
        )
    elif override.action == "offer_break":
        pause_learning_session(db, session.id, is_break=True)
    elif override.action in {"set_difficulty", "switch_activity"}:
        next_q, _ = await generate_next_question(
            db=db,
            session=session,
            plan=plan,
            child=child,
            attempts=attempts,
            override_activity_type=override.activity_type,
            override_difficulty=override.difficulty,
        )
        session.current_question_json = next_q.model_dump()
        session.current_difficulty = next_q.difficulty
        updated_question = session.current_question_json

    _record_event(
        db,
        session,
        event_type=f"therapist_override_{override.action}",
        source="therapist",
        evidence_status="therapist_confirmed",
        metadata=override.model_dump(),
    )
    db.commit()
    db.refresh(session)
    return {"session": session, "current_question": updated_question or session.current_question_json}
