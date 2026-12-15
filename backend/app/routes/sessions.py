"""Live adaptive session execution, observer overrides, events, analytics, and WebSocket sync."""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session

from app.ai.orchestrator import generate_next_question
from app.database.session import get_db
from app.models.entities import ChildProfile, QuestionAttempt, Reward, SessionEvent, SessionPlan, TherapySession
from app.schemas.sessions import (
    ChildResponseSubmit,
    SessionEndRequest,
    SessionStartRequest,
    TherapistOverrideRequest,
)
from app.services.analytics_service import compute_session_analytics
from app.services.session_service import (
    apply_therapist_override,
    end_learning_session,
    pause_learning_session,
    record_response_and_adapt,
    resume_learning_session,
    start_learning_session,
)
from app.services.ws_manager import observer_manager

router = APIRouter(tags=["sessions"])


def _serialize_session(s: TherapySession) -> dict:
    return {
        "id": s.id,
        "session_plan_id": s.session_plan_id,
        "child_id": s.child_id,
        "participant_id": s.participant_id,
        "therapist_id": s.therapist_id,
        "mode": s.mode,
        "status": s.status,
        "active_objective_id": s.active_objective_id,
        "current_question_index": s.current_question_index,
        "current_difficulty": s.current_difficulty,
        "current_assistance_level": s.current_assistance_level,
        "current_question": s.current_question_json,
        "audio_enabled": s.audio_enabled,
        "mascot_enabled": s.mascot_enabled,
        "rewards_enabled": s.rewards_enabled,
        "teaching_language": s.teaching_language,
        "break_count": s.break_count,
        "confirmed_human_prompts": s.confirmed_human_prompts,
        "stop_reason": s.stop_reason,
        "is_simulated": s.is_simulated,
        "started_at": s.started_at.isoformat(),
        "ended_at": s.ended_at.isoformat() if s.ended_at else None,
        "duration_seconds": s.duration_seconds,
    }


@router.get("/api/sessions")
def list_sessions(child_id: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(TherapySession)
    if child_id:
        q = q.filter(TherapySession.child_id == child_id)
    rows = q.order_by(TherapySession.started_at.desc()).all()
    return [_serialize_session(r) for r in rows]


@router.post("/api/sessions/start", status_code=201)
async def start_session(req: SessionStartRequest, db: Session = Depends(get_db)):
    try:
        res = await start_learning_session(db, req)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    out = {
        "session": _serialize_session(res["session"]),
        "current_question": res["current_question"],
        "adaptive_state": res["adaptive_state"],
    }
    await observer_manager.broadcast(res["session"].id, {"type": "session_started", **out})
    return out


@router.get("/api/sessions/{session_id}")
def get_session(session_id: str, db: Session = Depends(get_db)):
    s = db.get(TherapySession, session_id)
    if not s:
        raise HTTPException(status_code=404, detail="Session not found")
    rewards = db.query(Reward).filter(Reward.session_id == session_id).all()
    analytics = compute_session_analytics(db, session_id)
    return {
        "session": _serialize_session(s),
        "rewards": [
            {
                "id": r.id,
                "reward_type": r.reward_type,
                "asset_id": r.asset_id,
                "message": r.message,
                "earned_for": r.earned_for,
            }
            for r in rewards
        ],
        "analytics": analytics,
    }


@router.post("/api/sessions/{session_id}/response")
async def submit_response(session_id: str, req: ChildResponseSubmit, db: Session = Depends(get_db)):
    try:
        res = await record_response_and_adapt(db, session_id, req, auto_advance=True)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

    s = res["session"]
    payload = {
        "session": _serialize_session(s),
        "recorded_attempt": res.get("recorded_attempt"),
        "next_question": res.get("next_question"),
        "adaptive_state": res.get("adaptive_state"),
        "suggest_break": res.get("suggest_break", False),
        "recommended_complete": res.get("recommended_complete", False),
        "reward": res.get("reward"),
        "report_id": res.get("report_id"),
        "blocked": res.get("blocked", False),
        "reason": res.get("reason"),
    }
    await observer_manager.broadcast(session_id, {"type": "session_updated", **payload})
    return payload


@router.post("/api/sessions/{session_id}/next-question")
async def request_next_question(session_id: str, db: Session = Depends(get_db)):
    session = db.get(TherapySession, session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    if session.status in {"paused", "break", "stopped", "completed"}:
        raise HTTPException(status_code=409, detail=f"Cannot advance while session is {session.status}")

    child = db.get(ChildProfile, session.child_id)
    plan = db.get(SessionPlan, session.session_plan_id) if session.session_plan_id else None
    attempts = db.query(QuestionAttempt).filter(QuestionAttempt.session_id == session_id).all()
    next_q, state = await generate_next_question(db, session, plan, child, attempts)
    session.current_question_json = next_q.model_dump()
    session.current_question_index = (session.current_question_index or 1) + 1
    session.current_difficulty = next_q.difficulty
    session.current_assistance_level = next_q.assistanceLevel
    db.commit()
    db.refresh(session)
    out = {"session": _serialize_session(session), "next_question": next_q.model_dump(), "adaptive_state": state}
    await observer_manager.broadcast(session_id, {"type": "next_question", **out})
    return out


@router.post("/api/sessions/{session_id}/pause")
async def pause_session(session_id: str, is_break: bool = False, db: Session = Depends(get_db)):
    try:
        s = pause_learning_session(db, session_id, is_break=is_break)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    out = {"session": _serialize_session(s)}
    await observer_manager.broadcast(session_id, {"type": "session_paused", **out})
    return out


@router.post("/api/sessions/{session_id}/resume")
async def resume_session(session_id: str, db: Session = Depends(get_db)):
    try:
        s = resume_learning_session(db, session_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    out = {"session": _serialize_session(s)}
    await observer_manager.broadcast(session_id, {"type": "session_resumed", **out})
    return out


@router.post("/api/sessions/{session_id}/end")
async def end_session(
    session_id: str,
    req: SessionEndRequest = SessionEndRequest(),
    db: Session = Depends(get_db),
):
    try:
        res = end_learning_session(db, session_id, stop_reason=req.stop_reason, initiated_by=req.initiated_by)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    out = {"session": _serialize_session(res["session"]), "report_id": res["report_id"]}
    await observer_manager.broadcast(session_id, {"type": "session_ended", **out})
    return out


@router.post("/api/sessions/{session_id}/override")
async def therapist_override(session_id: str, req: TherapistOverrideRequest, db: Session = Depends(get_db)):
    try:
        res = await apply_therapist_override(db, session_id, req)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    out = {"session": _serialize_session(res["session"]), "current_question": res["current_question"]}
    await observer_manager.broadcast(session_id, {"type": "therapist_override", **out})
    return out


@router.get("/api/sessions/{session_id}/events")
def get_session_events(session_id: str, db: Session = Depends(get_db)):
    s = db.get(TherapySession, session_id)
    if not s:
        raise HTTPException(status_code=404, detail="Session not found")
    events = (
        db.query(SessionEvent)
        .filter(SessionEvent.session_id == session_id)
        .order_by(SessionEvent.timestamp.asc())
        .all()
    )
    return [
        {
            "event_id": e.event_id,
            "session_id": e.session_id,
            "participant_id": e.participant_id,
            "timestamp": e.timestamp.isoformat(),
            "event_type": e.event_type,
            "activity_id": e.activity_id,
            "question_id": e.question_id,
            "source": e.source,
            "evidence_status": e.evidence_status,
            "event_metadata": e.event_metadata,
        }
        for e in events
    ]


@router.get("/api/sessions/{session_id}/analytics")
def get_session_analytics(session_id: str, db: Session = Depends(get_db)):
    data = compute_session_analytics(db, session_id)
    if not data:
        raise HTTPException(status_code=404, detail="Session not found")
    return data


@router.websocket("/ws/sessions/{session_id}")
async def session_observer_ws(websocket: WebSocket, session_id: str):
    await observer_manager.connect(session_id, websocket)
    try:
        while True:
            msg = await websocket.receive_json()
            await observer_manager.broadcast(session_id, msg)
    except WebSocketDisconnect:
        observer_manager.disconnect(session_id, websocket)
    except Exception:
        observer_manager.disconnect(session_id, websocket)
