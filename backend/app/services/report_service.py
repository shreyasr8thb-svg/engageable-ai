"""Post-session report generation and therapist approval workflow."""

from datetime import datetime, timezone
from typing import Any, Dict, List
from sqlalchemy.orm import Session

from app.adaptive_engine.difficulty_mapper import generate_session_observations
from app.models.entities import ChildProfile, QuestionAttempt, SessionReport, TherapySession
from app.services.analytics_service import compute_session_analytics


def generate_or_refresh_report(
    db: Session,
    session_id: str,
    therapist_name: str = "Dr. Ananya Rao",
    therapist_comments: str = "",
) -> SessionReport:
    session = db.get(TherapySession, session_id)
    if not session:
        raise ValueError(f"Session '{session_id}' not found")
    child = db.get(ChildProfile, session.child_id)

    attempts = (
        db.query(QuestionAttempt)
        .filter(QuestionAttempt.session_id == session_id)
        .order_by(QuestionAttempt.presented_at.asc())
        .all()
    )
    observations = generate_session_observations(
        db=db,
        session_id=session.id,
        child_id=session.child_id,
        participant_id=session.participant_id,
        attempts=attempts,
    )
    analytics = compute_session_analytics(db, session_id)

    obs_dicts: List[Dict[str, Any]] = [
        {
            "id": o.id,
            "skill_id": o.skill_id,
            "observation": o.therapist_edited_text or o.observation_text,
            "evidence_summary": o.evidence_summary,
            "supporting_question_ids": o.supporting_question_ids,
            "evidence_limitation": o.evidence_limitation,
            "effective_strategy": o.effective_strategy,
            "area_for_practice": o.area_for_practice,
            "status": o.therapist_status,
        }
        for o in observations
    ]

    recommendations: List[str] = []
    for o in observations:
        if o.area_for_practice and o.area_for_practice not in recommendations:
            recommendations.append(o.area_for_practice)
        if o.effective_strategy:
            rec = f"Continue leveraging effective format: {o.effective_strategy}."
            if rec not in recommendations:
                recommendations.append(rec)
    if not recommendations:
        recommendations.append("Continue short, interest-aligned practice within therapist-approved objectives.")

    existing = db.query(SessionReport).filter(SessionReport.session_id == session_id).first()
    summary_payload = {
        "participant_id": session.participant_id,
        "child_display_name": child.display_name if child else session.participant_id,
        "session_date": session.started_at.isoformat(),
        "duration_seconds": session.duration_seconds,
        "objective_id": session.active_objective_id,
        "mode": session.mode,
        "is_simulated": session.is_simulated,
        "activities_presented": list(dict.fromkeys(a.activity_type for a in attempts if a.correctness not in {"break_requested", "stop_requested"})),
        **analytics["counts"],
        "rates": analytics["rates"],
        "break_requests": session.break_count,
        "confirmed_human_prompts": session.confirmed_human_prompts,
        "automated_digital_prompts": analytics["automated_digital_prompts"],
        "difficulty_changes": len(analytics["adaptations"]),
        "format_comparison": analytics["format_comparison"],
        "timeline": analytics["timeline"],
    }

    if existing:
        existing.therapist_name = therapist_name or existing.therapist_name
        existing.summary_metrics = summary_payload
        existing.observations = obs_dicts
        existing.recommendations = recommendations
        if therapist_comments:
            existing.therapist_comments = therapist_comments
        db.commit()
        db.refresh(existing)
        return existing

    report = SessionReport(
        session_id=session.id,
        child_id=session.child_id,
        participant_id=session.participant_id,
        therapist_name=therapist_name,
        summary_metrics=summary_payload,
        observations=obs_dicts,
        recommendations=recommendations,
        therapist_comments=therapist_comments,
        approval_status="draft",
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report


def approve_report(
    db: Session,
    report_id: str,
    approve: bool = True,
    therapist_name: str | None = None,
    therapist_comments: str | None = None,
    recommendations: List[str] | None = None,
) -> SessionReport:
    report = db.get(SessionReport, report_id)
    if not report:
        raise ValueError("Report not found")
    if therapist_name is not None:
        report.therapist_name = therapist_name
    if therapist_comments is not None:
        report.therapist_comments = therapist_comments
    if recommendations is not None:
        report.recommendations = recommendations
    report.approval_status = "approved" if approve else "draft"
    report.approved_at = datetime.now(timezone.utc) if approve else None
    db.commit()
    db.refresh(report)
    return report
