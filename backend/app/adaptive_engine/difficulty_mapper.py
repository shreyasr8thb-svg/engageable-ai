"""Core Innovation: AI Learning Difficulty Mapping Engine.

Analyses recorded attempts and presentation formats to generate evidence-based,
non-diagnostic educational observations and hypotheses for targeted follow-ups.
"""

from typing import Any, Dict, List, Optional, Tuple
from sqlalchemy.orm import Session

from app.models.entities import LearningObservation, QuestionAttempt, SkillProfile


def compute_evidence_sufficiency(count: int) -> str:
    if count < 3:
        return "insufficient"
    if count < 6:
        return "emerging"
    if count < 10:
        return "moderate"
    return "sufficient"


def compute_mastery_score(
    independent_correct: int,
    assisted_correct: int,
    incorrect_count: int,
) -> float:
    """Calculate task mastery strictly from measurable outcomes.
    Uncertain, skipped, and break events are NOT penalized as incorrect.
    """
    measurable = independent_correct + assisted_correct + incorrect_count
    if measurable == 0:
        return 0.0
    weighted = (independent_correct * 1.0) + (assisted_correct * 0.65)
    return round(min(1.0, max(0.0, weighted / measurable)), 3)


def identify_candidate_barriers(attempt: QuestionAttempt) -> List[str]:
    """Generate educational hypotheses (never clinical labels) after an incorrect response."""
    barriers: List[str] = []
    fmt = (attempt.presentation_format or "").lower()
    q_text = (attempt.question_text or "").lower()

    if "3" in fmt or "4" in fmt:
        barriers.append("Possible choice overload (3+ visual options presented)")
    if any(w in q_text for w in ["happy", "sad", "angry", "surprised", "fear"]):
        barriers.append("Possible difficulty mapping abstract emotion label to expression")
    if attempt.response_time_ms and attempt.response_time_ms < 1200:
        barriers.append("Rapid response (possible accidental tap or brief scanning time)")
    elif attempt.response_time_ms and attempt.response_time_ms > 12000:
        barriers.append("Extended processing latency (may benefit from simplified instruction)")
    if "spoken" in fmt:
        barriers.append("Spoken instruction comprehension load without visual simplification")
    if not barriers:
        barriers.append("Unfamiliar visual example or presentation format")
    return barriers


def update_skill_profile_from_attempt(
    db: Session,
    child_id: str,
    participant_id: str,
    attempt: QuestionAttempt,
) -> SkillProfile:
    """Update or create the SkillProfile record strictly from recorded attempt evidence."""
    profile = (
        db.query(SkillProfile)
        .filter(
            SkillProfile.child_id == child_id,
            SkillProfile.objective_id == attempt.objective_id,
            SkillProfile.skill_id == attempt.skill_id,
        )
        .first()
    )
    if not profile:
        profile = SkillProfile(
            child_id=child_id,
            participant_id=participant_id,
            objective_id=attempt.objective_id,
            skill_id=attempt.skill_id,
            recent_performance_history=[],
            possible_learning_barriers=[],
            effective_teaching_strategies=[],
            format_performance={},
        )
        db.add(profile)

    profile.total_attempts = (profile.total_attempts or 0) + 1
    if attempt.correctness == "independent_correct":
        profile.independent_correct = (profile.independent_correct or 0) + 1
    elif attempt.correctness == "assisted_correct":
        profile.assisted_correct = (profile.assisted_correct or 0) + 1
    elif attempt.correctness == "incorrect":
        profile.incorrect_responses = (profile.incorrect_responses or 0) + 1
    elif attempt.correctness == "uncertain":
        profile.uncertain_responses = (profile.uncertain_responses or 0) + 1
    elif attempt.correctness == "skipped":
        profile.skipped_responses = (profile.skipped_responses or 0) + 1

    # Running latency average for measurable responses
    if attempt.response_time_ms > 0 and attempt.correctness not in {"break_requested", "stop_requested"}:
        prev_n = max(0, profile.total_attempts - 1)
        prev_avg = profile.avg_response_latency_ms or 0.0
        profile.avg_response_latency_ms = round(
            ((prev_avg * prev_n) + attempt.response_time_ms) / max(1, profile.total_attempts), 1
        )

    profile.assistance_level = attempt.assistance_level
    profile.difficulty_level = attempt.difficulty_level

    # Update presentation format performance table
    fmt_map: Dict[str, Dict[str, int]] = dict(profile.format_performance or {})
    fmt_key = attempt.presentation_format or attempt.activity_type
    fmt_entry = dict(fmt_map.get(fmt_key, {"correct": 0, "total": 0}))
    if attempt.correctness in {"independent_correct", "assisted_correct", "incorrect"}:
        fmt_entry["total"] = fmt_entry.get("total", 0) + 1
        if attempt.correctness in {"independent_correct", "assisted_correct"}:
            fmt_entry["correct"] = fmt_entry.get("correct", 0) + 1
        fmt_map[fmt_key] = fmt_entry
    profile.format_performance = fmt_map

    # Track recent history (keep last 15)
    history = list(profile.recent_performance_history or [])
    history.append(
        {
            "question_id": attempt.question_id,
            "outcome": attempt.correctness,
            "format": fmt_key,
            "difficulty": attempt.difficulty_level,
            "assistance": attempt.assistance_level,
        }
    )
    profile.recent_performance_history = history[-15:]

    measurable_count = (
        (profile.independent_correct or 0)
        + (profile.assisted_correct or 0)
        + (profile.incorrect_responses or 0)
    )
    profile.evidence_count = measurable_count
    profile.evidence_sufficiency = compute_evidence_sufficiency(measurable_count)
    profile.estimated_mastery = compute_mastery_score(
        profile.independent_correct or 0,
        profile.assisted_correct or 0,
        profile.incorrect_responses or 0,
    )

    if attempt.correctness == "incorrect":
        existing_barriers = list(profile.possible_learning_barriers or [])
        for b in identify_candidate_barriers(attempt):
            if b not in existing_barriers:
                existing_barriers.append(b)
        profile.possible_learning_barriers = existing_barriers[-6:]

    if attempt.correctness in {"independent_correct", "assisted_correct"}:
        strategies = list(profile.effective_teaching_strategies or [])
        label = f"{fmt_key.replace('_', ' ')} (Level {attempt.assistance_level} support)"
        if label not in strategies:
            strategies.append(label)
        profile.effective_teaching_strategies = strategies[-6:]

    db.flush()
    return profile


def generate_session_observations(
    db: Session,
    session_id: str,
    child_id: str,
    participant_id: str,
    attempts: List[QuestionAttempt],
) -> List[LearningObservation]:
    """Build strictly evidence-backed, non-diagnostic educational observations for a session."""
    db.query(LearningObservation).filter(LearningObservation.session_id == session_id).delete()

    by_skill: Dict[str, List[QuestionAttempt]] = {}
    for att in attempts:
        if att.correctness in {"break_requested", "stop_requested"}:
            continue
        by_skill.setdefault(att.skill_id, []).append(att)

    observations: List[LearningObservation] = []
    for skill_id, skill_atts in by_skill.items():
        indep = sum(1 for a in skill_atts if a.correctness == "independent_correct")
        asst = sum(1 for a in skill_atts if a.correctness == "assisted_correct")
        inc = sum(1 for a in skill_atts if a.correctness == "incorrect")
        unc = sum(1 for a in skill_atts if a.correctness == "uncertain")
        skp = sum(1 for a in skill_atts if a.correctness == "skipped")
        measurable = indep + asst + inc
        q_ids = [a.question_id for a in skill_atts]

        # Compare presentation formats within this skill
        format_stats: Dict[str, Tuple[int, int]] = {}
        for a in skill_atts:
            if a.correctness in {"independent_correct", "assisted_correct", "incorrect"}:
                c, t = format_stats.get(a.presentation_format, (0, 0))
                is_ok = 1 if a.correctness in {"independent_correct", "assisted_correct"} else 0
                format_stats[a.presentation_format] = (c + is_ok, t + 1)

        best_fmt = ""
        if format_stats:
            best_fmt_key, (bc, bt) = max(
                format_stats.items(),
                key=lambda kv: (kv[1][0] / max(1, kv[1][1]), kv[1][1]),
            )
            if bt > 0:
                best_fmt = f"{best_fmt_key.replace('_', ' ')} ({bc}/{bt} correct)"

        if measurable == 0:
            obs_text = (
                f"Recorded {len(skill_atts)} non-scored or uncertain interaction(s) for "
                f"{skill_id.replace('_', ' ')} ({unc} uncertain, {skp} skipped)."
            )
            area = f"Gather additional measurable tasks for {skill_id.replace('_', ' ')}."
        else:
            obs_text = (
                f"Across {measurable} measurable task(s) in {skill_id.replace('_', ' ')}, "
                f"the participant achieved {indep}/{measurable} independent correct and "
                f"{asst}/{measurable} assisted correct responses"
            )
            if inc > 0:
                obs_text += f", with {inc} incorrect attempt(s) prompting adaptive adjustments."
            else:
                obs_text += "."
            if best_fmt:
                obs_text += f" Stronger performance was observed with {best_fmt}."
            area = (
                f"Continue guided practice in {skill_id.replace('_', ' ')} before expanding choice count."
                if (indep / max(1, measurable)) < 0.7
                else f"Gradually generalise {skill_id.replace('_', ' ')} across new contexts."
            )

        limitation = (
            f"Evidence sufficiency: {compute_evidence_sufficiency(measurable)} ({measurable} measurable task(s) in 1 session). "
            "Observations describe task-level patterns only and do not diagnose underlying conditions."
        )

        obs = LearningObservation(
            session_id=session_id,
            child_id=child_id,
            participant_id=participant_id,
            skill_id=skill_id,
            observation_text=obs_text,
            evidence_summary=f"Independent: {indep}, Assisted: {asst}, Incorrect: {inc}, Uncertain: {unc}, Skipped: {skp}",
            supporting_question_ids=q_ids,
            evidence_limitation=limitation,
            effective_strategy=best_fmt or "Visual and supportive prompting",
            area_for_practice=area,
            therapist_status="pending",
        )
        db.add(obs)
        observations.append(obs)

    db.flush()
    return observations
