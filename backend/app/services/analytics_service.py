"""Strict event-driven analytics & baseline comparison computations."""

from typing import Any, Dict, List, Optional
from sqlalchemy.orm import Session

from app.models.entities import (
    AdaptationEvent,
    AssistanceEvent,
    BaselineRecord,
    ChildProfile,
    LearningObservation,
    QuestionAttempt,
    Reward,
    SessionEvent,
    SessionPlan,
    SkillProfile,
    TherapySession,
)


def compute_session_analytics(db: Session, session_id: str) -> Dict[str, Any]:
    session = db.get(TherapySession, session_id)
    if not session:
        return {}

    attempts = (
        db.query(QuestionAttempt)
        .filter(QuestionAttempt.session_id == session_id)
        .order_by(QuestionAttempt.presented_at.asc())
        .all()
    )
    adaptations = (
        db.query(AdaptationEvent)
        .filter(AdaptationEvent.session_id == session_id)
        .order_by(AdaptationEvent.timestamp.asc())
        .all()
    )
    assistance_events = (
        db.query(AssistanceEvent)
        .filter(AssistanceEvent.session_id == session_id)
        .order_by(AssistanceEvent.timestamp.asc())
        .all()
    )
    observations = (
        db.query(LearningObservation)
        .filter(LearningObservation.session_id == session_id)
        .all()
    )
    rewards = db.query(Reward).filter(Reward.session_id == session_id).all()
    events = (
        db.query(SessionEvent)
        .filter(SessionEvent.session_id == session_id)
        .order_by(SessionEvent.timestamp.asc())
        .all()
    )

    task_attempts = [a for a in attempts if a.correctness not in {"break_requested", "stop_requested"}]
    indep = sum(1 for a in task_attempts if a.correctness == "independent_correct")
    asst = sum(1 for a in task_attempts if a.correctness == "assisted_correct")
    inc = sum(1 for a in task_attempts if a.correctness == "incorrect")
    unc = sum(1 for a in task_attempts if a.correctness == "uncertain")
    skp = sum(1 for a in task_attempts if a.correctness == "skipped")
    unverified = sum(1 for a in task_attempts if a.correctness in {"not_measurable", "completed_unverified"})

    total_questions = len(task_attempts)
    measurable = indep + asst + inc
    latencies = [a.response_time_ms for a in task_attempts if a.response_time_ms and a.response_time_ms > 0]
    avg_latency_ms = round(sum(latencies) / len(latencies), 1) if latencies else 0.0

    # Format comparison strictly from recorded outcomes
    format_breakdown: Dict[str, Dict[str, Any]] = {}
    for a in task_attempts:
        fmt = a.presentation_format or a.activity_type
        entry = format_breakdown.setdefault(
            fmt,
            {"format": fmt, "total": 0, "independent": 0, "assisted": 0, "incorrect": 0, "uncertain": 0},
        )
        entry["total"] += 1
        if a.correctness == "independent_correct":
            entry["independent"] += 1
        elif a.correctness == "assisted_correct":
            entry["assisted"] += 1
        elif a.correctness == "incorrect":
            entry["incorrect"] += 1
        elif a.correctness == "uncertain":
            entry["uncertain"] += 1

    for entry in format_breakdown.values():
        m = entry["independent"] + entry["assisted"] + entry["incorrect"]
        entry["measurable_count"] = m
        entry["success_rate_pct"] = round(((entry["independent"] + entry["assisted"]) / m) * 100, 1) if m > 0 else None

    # Timeline for charts
    timeline = [
        {
            "step": idx + 1,
            "question_id": a.question_id,
            "activity_type": a.activity_type,
            "presentation_format": a.presentation_format,
            "difficulty": a.difficulty_level,
            "assistance_level": a.assistance_level,
            "correctness": a.correctness,
            "response_time_ms": a.response_time_ms,
            "strategy": a.ai_adaptation_strategy,
            "rationale": a.ai_rationale,
            "generation_source": a.generation_source,
        }
        for idx, a in enumerate(task_attempts)
    ]

    digital_prompts = sum(1 for e in assistance_events if e.source == "ai")

    return {
        "session_id": session.id,
        "participant_id": session.participant_id,
        "child_id": session.child_id,
        "objective_id": session.active_objective_id,
        "mode": session.mode,
        "status": session.status,
        "is_simulated": session.is_simulated,
        "duration_seconds": session.duration_seconds,
        "break_count": session.break_count,
        "confirmed_human_prompts": session.confirmed_human_prompts,
        "automated_digital_prompts": digital_prompts,
        "counts": {
            "questions_attempted": total_questions,
            "measurable_responses": measurable,
            "independent_correct": indep,
            "assisted_correct": asst,
            "incorrect": inc,
            "uncertain": unc,
            "skipped": skp,
            "not_measurable": unverified,
        },
        "rates": {
            "independent_pct": round((indep / measurable) * 100, 1) if measurable > 0 else None,
            "assisted_pct": round((asst / measurable) * 100, 1) if measurable > 0 else None,
            "combined_success_pct": round(((indep + asst) / measurable) * 100, 1) if measurable > 0 else None,
        },
        "avg_response_latency_ms": avg_latency_ms,
        "format_comparison": list(format_breakdown.values()),
        "timeline": timeline,
        "adaptations": [
            {
                "id": ad.id,
                "question_id": ad.question_id,
                "trigger_reason": ad.trigger_reason,
                "previous_strategy": ad.previous_strategy,
                "new_strategy": ad.new_strategy,
                "previous_difficulty": ad.previous_difficulty,
                "new_difficulty": ad.new_difficulty,
                "previous_assistance": ad.previous_assistance,
                "new_assistance": ad.new_assistance,
                "hypothesis_tested": ad.hypothesis_tested,
                "educational_rationale": ad.educational_rationale,
                "generation_source": ad.generation_source,
                "timestamp": ad.timestamp.isoformat(),
            }
            for ad in adaptations
        ],
        "observations": [
            {
                "id": o.id,
                "skill_id": o.skill_id,
                "observation_text": o.therapist_edited_text or o.observation_text,
                "evidence_summary": o.evidence_summary,
                "supporting_question_ids": o.supporting_question_ids,
                "evidence_limitation": o.evidence_limitation,
                "effective_strategy": o.effective_strategy,
                "area_for_practice": o.area_for_practice,
                "therapist_status": o.therapist_status,
            }
            for o in observations
        ],
        "rewards_earned": len(rewards),
        "event_count": len(events),
        "evidence_note": (
            "Simulated demonstration data" if session.is_simulated else "Measured directly from recorded session events"
        ),
    }


def compute_baseline_comparison(
    baseline: BaselineRecord,
    adaptive_session: Optional[TherapySession],
    adaptive_analytics: Optional[Dict[str, Any]],
) -> Dict[str, Any]:
    """Compare traditional baseline vs AI-assisted session with strict zero-denominator & provenance rules."""
    if not adaptive_session or not adaptive_analytics:
        return {
            "baseline_id": baseline.id,
            "baseline_label": baseline.label,
            "comparable_session_id": None,
            "engagement_improvement_pct": None,
            "engagement_improvement_display": "N/A",
            "therapist_prompt_reduction_pct": None,
            "therapist_prompt_reduction_display": "N/A",
            "note": "No matching adaptive session available for comparison yet.",
        }

    # Note: screen duration is NOT automatically assumed equal to therapist-observed meaningful participation
    adaptive_participation_min = round((adaptive_session.duration_seconds or 0) / 60.0, 2) if adaptive_session.duration_seconds else None
    baseline_participation = baseline.meaningful_participation_minutes

    if baseline_participation is not None and baseline_participation > 0 and adaptive_participation_min is not None:
        eng_imp = round(((adaptive_participation_min - baseline_participation) / baseline_participation) * 100, 1)
        eng_disp = f"{eng_imp:+.1f}%"
    else:
        eng_imp = None
        eng_disp = "N/A"

    base_human_prompts = baseline.confirmed_human_prompts
    adapt_human_prompts = adaptive_session.confirmed_human_prompts
    if base_human_prompts is not None and base_human_prompts > 0 and adapt_human_prompts is not None:
        prompt_red = round(((base_human_prompts - adapt_human_prompts) / base_human_prompts) * 100, 1)
        prompt_disp = f"{prompt_red:+.1f}%"
    else:
        prompt_red = None
        prompt_disp = "N/A"

    return {
        "baseline_id": baseline.id,
        "baseline_label": baseline.label,
        "baseline_date": baseline.session_date,
        "objective_id": baseline.objective_id,
        "is_simulated": baseline.is_simulated or adaptive_session.is_simulated,
        "comparable_session_id": adaptive_session.id,
        "baseline_metrics": {
            "meaningful_participation_minutes": baseline_participation,
            "meaningful_participation_status": baseline.meaningful_participation_status,
            "independent_task_rate": baseline.independent_task_rate,
            "activity_completion_rate": baseline.activity_completion_rate,
            "confirmed_human_prompts": base_human_prompts,
            "automated_digital_prompts": baseline.automated_digital_prompts,
            "prep_time_minutes": baseline.prep_time_minutes,
            "doc_time_minutes": baseline.doc_time_minutes,
        },
        "adaptive_metrics": {
            "session_duration_minutes": adaptive_participation_min,
            "participation_status": "estimated_from_active_task_time" if adaptive_participation_min is not None else "unknown",
            "independent_task_rate": adaptive_analytics["rates"]["independent_pct"],
            "combined_success_rate": adaptive_analytics["rates"]["combined_success_pct"],
            "confirmed_human_prompts": adapt_human_prompts,
            "human_prompts_status": "therapist_confirmed",
            "automated_digital_prompts": adaptive_analytics["automated_digital_prompts"],
            "digital_prompts_status": "measured",
        },
        "engagement_improvement_pct": eng_imp,
        "engagement_improvement_display": eng_disp,
        "therapist_prompt_reduction_pct": prompt_red,
        "therapist_prompt_reduction_display": prompt_disp,
    }


def compute_child_analytics(db: Session, child_id: str) -> Dict[str, Any]:
    child = db.get(ChildProfile, child_id)
    if not child:
        return {}

    skills = db.query(SkillProfile).filter(SkillProfile.child_id == child_id).all()
    sessions = (
        db.query(TherapySession)
        .filter(TherapySession.child_id == child_id)
        .order_by(TherapySession.started_at.asc())
        .all()
    )
    baselines = db.query(BaselineRecord).filter(BaselineRecord.child_id == child_id).all()
    observations = (
        db.query(LearningObservation)
        .filter(LearningObservation.child_id == child_id)
        .order_by(LearningObservation.created_at.desc())
        .all()
    )

    session_summaries: List[Dict[str, Any]] = []
    latest_by_obj: Dict[str, tuple[TherapySession, Dict[str, Any]]] = {}
    for s in sessions:
        sa = compute_session_analytics(db, s.id)
        session_summaries.append(
            {
                "session_id": s.id,
                "date": s.started_at.isoformat(),
                "objective_id": s.active_objective_id,
                "mode": s.mode,
                "status": s.status,
                "is_simulated": s.is_simulated,
                "questions_attempted": sa["counts"]["questions_attempted"],
                "independent_correct": sa["counts"]["independent_correct"],
                "assisted_correct": sa["counts"]["assisted_correct"],
                "incorrect": sa["counts"]["incorrect"],
                "independent_pct": sa["rates"]["independent_pct"],
                "break_count": s.break_count,
                "duration_seconds": s.duration_seconds,
            }
        )
        if s.status in {"completed", "stopped"}:
            latest_by_obj[s.active_objective_id] = (s, sa)

    comparisons = []
    for b in baselines:
        match = latest_by_obj.get(b.objective_id)
        comparisons.append(compute_baseline_comparison(b, match[0] if match else None, match[1] if match else None))

    return {
        "child": {
            "id": child.id,
            "participant_id": child.participant_id,
            "display_name": child.display_name,
            "is_simulated": child.is_simulated,
        },
        "skills": [
            {
                "id": sk.id,
                "objective_id": sk.objective_id,
                "skill_id": sk.skill_id,
                "total_attempts": sk.total_attempts,
                "independent_correct": sk.independent_correct,
                "assisted_correct": sk.assisted_correct,
                "incorrect_responses": sk.incorrect_responses,
                "uncertain_responses": sk.uncertain_responses,
                "skipped_responses": sk.skipped_responses,
                "assistance_level": sk.assistance_level,
                "difficulty_level": sk.difficulty_level,
                "avg_response_latency_ms": sk.avg_response_latency_ms,
                "estimated_mastery": sk.estimated_mastery,
                "evidence_count": sk.evidence_count,
                "evidence_sufficiency": sk.evidence_sufficiency,
                "possible_learning_barriers": sk.possible_learning_barriers,
                "effective_teaching_strategies": sk.effective_teaching_strategies,
                "format_performance": sk.format_performance,
                "recent_performance_history": sk.recent_performance_history,
            }
            for sk in skills
        ],
        "session_progression": session_summaries,
        "observations": [
            {
                "id": o.id,
                "session_id": o.session_id,
                "skill_id": o.skill_id,
                "observation_text": o.therapist_edited_text or o.observation_text,
                "evidence_summary": o.evidence_summary,
                "supporting_question_ids": o.supporting_question_ids,
                "evidence_limitation": o.evidence_limitation,
                "effective_strategy": o.effective_strategy,
                "area_for_practice": o.area_for_practice,
                "therapist_status": o.therapist_status,
            }
            for o in observations
        ],
        "baseline_comparisons": comparisons,
    }


def compute_dashboard_overview(db: Session) -> Dict[str, Any]:
    """Compute therapist overview dashboard strictly from recorded DB rows (zero hardcoded numbers)."""
    total_children = db.query(ChildProfile).count()
    all_sessions = db.query(TherapySession).order_by(TherapySession.started_at.desc()).all()
    completed_sessions = [s for s in all_sessions if s.status in {"completed", "stopped"}]
    upcoming_plans = db.query(SessionPlan).filter(SessionPlan.status.in_(["draft", "approved"])).count()

    all_attempts = db.query(QuestionAttempt).all()
    task_attempts = [a for a in all_attempts if a.correctness not in {"break_requested", "stop_requested"}]
    indep = sum(1 for a in task_attempts if a.correctness == "independent_correct")
    asst = sum(1 for a in task_attempts if a.correctness == "assisted_correct")
    inc = sum(1 for a in task_attempts if a.correctness == "incorrect")
    measurable = indep + asst + inc

    skills = db.query(SkillProfile).all()
    frequently_practised = sorted(
        [
            {
                "skill_id": s.skill_id,
                "objective_id": s.objective_id,
                "attempts": s.total_attempts,
                "mastery": s.estimated_mastery,
                "evidence_sufficiency": s.evidence_sufficiency,
            }
            for s in skills
        ],
        key=lambda x: x["attempts"],
        reverse=True,
    )[:6]

    effective_strategies: List[str] = []
    objectives_needing_practice: List[Dict[str, Any]] = []
    for s in skills:
        for st in (s.effective_teaching_strategies or []):
            if st not in effective_strategies:
                effective_strategies.append(st)
        if s.evidence_count > 0 and s.estimated_mastery < 0.7:
            objectives_needing_practice.append(
                {
                    "objective_id": s.objective_id,
                    "skill_id": s.skill_id,
                    "mastery": s.estimated_mastery,
                    "evidence_count": s.evidence_count,
                }
            )

    recent_sessions = []
    for s in all_sessions[:6]:
        sa = compute_session_analytics(db, s.id)
        recent_sessions.append(
            {
                "id": s.id,
                "participant_id": s.participant_id,
                "child_id": s.child_id,
                "objective_id": s.active_objective_id,
                "mode": s.mode,
                "status": s.status,
                "is_simulated": s.is_simulated,
                "started_at": s.started_at.isoformat(),
                "questions_attempted": sa["counts"]["questions_attempted"],
                "independent_pct": sa["rates"]["independent_pct"],
            }
        )

    return {
        "total_children": total_children,
        "completed_sessions": len(completed_sessions),
        "total_sessions": len(all_sessions),
        "upcoming_planned_sessions": upcoming_plans,
        "sample_counts": {
            "total_task_attempts": len(task_attempts),
            "measurable_attempts": measurable,
            "independent_correct": indep,
            "assisted_correct": asst,
            "incorrect": inc,
        },
        "independent_response_pct": round((indep / measurable) * 100, 1) if measurable > 0 else None,
        "assisted_response_pct": round((asst / measurable) * 100, 1) if measurable > 0 else None,
        "avg_task_completion_pct": round(((indep + asst) / measurable) * 100, 1) if measurable > 0 else None,
        "frequently_practised_skills": frequently_practised,
        "effective_observed_strategies": effective_strategies[:6],
        "objectives_needing_practice": objectives_needing_practice[:6],
        "recent_sessions": recent_sessions,
    }
