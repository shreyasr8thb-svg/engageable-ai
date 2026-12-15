"""Hybrid rule-based + AI-assisted adaptive questioning policy engine.

Implements:
- Objective preservation (never switches outside therapist-approved objectives)
- Different response histories produce different next questions
- Prompt fading hierarchy (Level 0..4)
- Configurable thresholds (simplify on repeated mistakes, advance on consecutive independent mastery)
- Respectful handling of uncertain speech, skipped items, breaks, and stops
"""

from copy import deepcopy
from typing import Any, Dict, List, Optional, Tuple

from app.adaptive_engine.question_bank import TRANSLATIONS, get_questions_for_objective
from app.models.entities import ChildProfile, QuestionAttempt, SessionPlan, TherapySession
from app.schemas.ai_schemas import NextQuestionPayload


DEFAULT_THRESHOLDS = {
    "incorrect_to_simplify": 2,
    "correct_to_advance": 3,
    "inactivity_cue_seconds": 15,
    "struggle_to_offer_break": 3,
}


def compute_adaptive_state(
    attempts: List[QuestionAttempt],
    min_difficulty: int,
    max_difficulty: int,
    current_difficulty: int,
    current_assistance: int,
    thresholds: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """Derive deterministic adaptation signals from recent session attempts."""
    cfg = {**DEFAULT_THRESHOLDS, **(thresholds or {})}
    # Ignore break/stop markers when counting task streaks
    task_attempts = [a for a in attempts if a.correctness not in {"break_requested", "stop_requested"}]

    consecutive_incorrect = 0
    for a in reversed(task_attempts):
        if a.correctness == "incorrect":
            consecutive_incorrect += 1
        else:
            break

    consecutive_independent = 0
    for a in reversed(task_attempts):
        if a.correctness == "independent_correct":
            consecutive_independent += 1
        else:
            break

    consecutive_success_any = 0
    for a in reversed(task_attempts):
        if a.correctness in {"independent_correct", "assisted_correct"}:
            consecutive_success_any += 1
        else:
            break

    last_attempt = task_attempts[-1] if task_attempts else None
    last_outcome = last_attempt.correctness if last_attempt else "none"
    used_question_ids = [a.question_id for a in task_attempts]

    new_difficulty = current_difficulty
    new_assistance = current_assistance
    strategy = "baseline_start"
    rationale = "Starting session within therapist-approved objective and starting difficulty."
    hypothesis = ""
    suggest_break = False
    prefer_simplified_cue = False
    prefer_interest_theme = False
    prefer_fewer_choices = False

    if last_outcome == "none":
        strategy = "baseline_start"
    elif last_outcome == "uncertain":
        # Never treat uncertain speech/input as incorrect!
        strategy = "clarify_with_visual_support"
        rationale = "Previous input was uncertain; offering clear visual cards without penalising score."
        new_assistance = max(current_assistance, 1)
    elif last_outcome == "skipped":
        strategy = "respect_skip_shift_format"
        rationale = "Child skipped previous item; shifting to a gentle interest-aligned format within the same objective."
        prefer_interest_theme = True
        new_assistance = max(current_assistance, 1)
    elif last_outcome == "incorrect":
        prefer_fewer_choices = True
        prefer_interest_theme = True
        if consecutive_incorrect >= cfg["struggle_to_offer_break"]:
            suggest_break = True
            new_difficulty = max(min_difficulty, current_difficulty - 1)
            new_assistance = min(4, max(current_assistance + 1, 3))
            strategy = "reduce_complexity_and_offer_break"
            rationale = (
                f"{consecutive_incorrect} consecutive incorrect responses detected; reducing difficulty, "
                "raising guided assistance, and offering an optional calming break."
            )
            hypothesis = "cognitive_or_sensory_fatigue"
        elif consecutive_incorrect >= cfg["incorrect_to_simplify"]:
            new_difficulty = max(min_difficulty, current_difficulty - 1)
            new_assistance = min(4, max(current_assistance + 1, 2))
            prefer_simplified_cue = True
            strategy = "simplify_language_and_increase_scaffold"
            rationale = (
                f"{consecutive_incorrect} consecutive incorrect responses; switching presentation format, "
                "simplifying wording, and increasing visual assistance."
            )
            hypothesis = "format_or_language_barrier"
        else:
            # First incorrect: test single-factor hypothesis (word label vs choice count)
            new_assistance = min(4, max(current_assistance, 2))
            prefer_simplified_cue = True
            strategy = "test_word_and_choice_hypothesis"
            rationale = (
                "Single incorrect response; keeping same objective while simplifying instruction phrasing "
                "and reducing choices to isolate whether vocabulary or visual clutter caused difficulty."
            )
            hypothesis = "word_comprehension_or_choice_overload"
    elif last_outcome in {"independent_correct", "assisted_correct"}:
        if consecutive_independent >= cfg["correct_to_advance"] and current_difficulty < max_difficulty:
            new_difficulty = min(max_difficulty, current_difficulty + 1)
            new_assistance = max(0, current_assistance - 1)
            strategy = "advance_difficulty_within_bounds"
            rationale = (
                f"{consecutive_independent} consecutive independent correct responses across varied items; "
                f"advancing difficulty to level {new_difficulty} while fading prompts."
            )
        elif consecutive_success_any >= 2 and current_assistance > 0:
            new_assistance = max(0, current_assistance - 1)
            strategy = "fade_assistance_and_generalise"
            rationale = (
                f"Consistent success ({consecutive_success_any} in a row); fading assistance to Level {new_assistance} "
                "and presenting a new interest-aligned example."
            )
            prefer_interest_theme = True
        else:
            strategy = "reinforce_and_vary_context"
            rationale = "Successful response; presenting another example of the approved concept in a fresh context."
            prefer_interest_theme = True

    return {
        "new_difficulty": max(min_difficulty, min(max_difficulty, new_difficulty)),
        "new_assistance": max(0, min(4, new_assistance)),
        "strategy": strategy,
        "rationale": rationale,
        "hypothesis": hypothesis,
        "suggest_break": suggest_break,
        "prefer_simplified_cue": prefer_simplified_cue,
        "prefer_interest_theme": prefer_interest_theme,
        "prefer_fewer_choices": prefer_fewer_choices,
        "consecutive_incorrect": consecutive_incorrect,
        "consecutive_independent": consecutive_independent,
        "last_outcome": last_outcome,
        "used_question_ids": used_question_ids,
        "last_question_id": last_attempt.question_id if last_attempt else None,
        "last_activity_type": last_attempt.activity_type if last_attempt else None,
    }


def personalise_question_dict(
    q: Dict[str, Any],
    child: Optional[ChildProfile],
    state: Dict[str, Any],
    language: str,
) -> Dict[str, Any]:
    """Adapt question choices, theme, and prompt fading cleanly."""
    item = deepcopy(q)
    interests = list(child.interests if child and child.interests else ["animals"])
    fav_animals = list(child.favourite_animals if child and child.favourite_animals else ["puppy"])
    fav_colours = list(child.favourite_colours if child and child.favourite_colours else ["blue"])

    # Avoid giant choice lists when assistanceLevel >= 2 or prefer_fewer_choices
    if state["prefer_fewer_choices"] and len(item.get("answerOptions", [])) > 2 and item["activityType"] in {
        "emotion_explorer",
        "object_recognition",
        "social_story",
    }:
        correct_id = item["correctAnswer"]
        correct_opts = [o for o in item["answerOptions"] if o["id"] == correct_id]
        other_opts = [o for o in item["answerOptions"] if o["id"] != correct_id]
        if correct_opts and other_opts:
            item["answerOptions"] = [correct_opts[0], other_opts[0]]
            item["presentationFormat"] = "reduced_choices_2"

    # Inject child interest flavour into hint/spoken wording when helpful without changing objective
    if state["prefer_interest_theme"] and item["themeTag"] == "general":
        if "animals" in interests:
            item["themeTag"] = "animals"
            if language == "en":
                item["hint"] = f"{item.get('hint', '')} Imagine Buddy's friendly {fav_animals[0]} cheering for you!".strip()
        elif "cars" in interests or "trains" in interests:
            item["themeTag"] = "cars"
        elif "space" in interests:
            item["themeTag"] = "space"

    # Language reassurance
    if language in TRANSLATIONS and state["suggest_break"]:
        item["spokenInstruction"] = f"{TRANSLATIONS[language]['great_effort']} {item['spokenInstruction']}"

    item["difficulty"] = max(1, min(5, state["new_difficulty"] if item["difficulty"] else 1))
    item["assistanceLevel"] = state["new_assistance"]
    item["adaptationStrategy"] = state["strategy"]
    item["educationalRationale"] = state["rationale"]
    item["hypothesisTested"] = state["hypothesis"] or None
    item["evidenceReferences"] = [
        f"recent_outcome:{state['last_outcome']}",
        f"consecutive_incorrect:{state['consecutive_incorrect']}",
        f"consecutive_independent:{state['consecutive_independent']}",
        f"favourite_interests:{','.join(interests[:2])}",
    ]
    item["uncertaintyLevel"] = "low" if state["last_outcome"] != "uncertain" else "moderate"
    return item


def select_offline_next_question(
    session: TherapySession,
    plan: Optional[SessionPlan],
    child: Optional[ChildProfile],
    attempts: List[QuestionAttempt],
    override_activity_type: Optional[str] = None,
    override_difficulty: Optional[int] = None,
) -> Tuple[NextQuestionPayload, Dict[str, Any]]:
    """Deterministically select & adapt the next question using the approved local bank."""
    objective_id = session.active_objective_id or (plan.primary_objective_id if plan else "emotion_recognition")
    permitted_activities = list(plan.permitted_question_types) if plan and plan.permitted_question_types else []
    min_diff = child.min_difficulty if child else (plan.starting_difficulty if plan else 1)
    max_diff = plan.max_difficulty if plan else (child.max_difficulty if child else 4)
    thresholds = plan.adaptive_thresholds if plan and plan.adaptive_thresholds else DEFAULT_THRESHOLDS
    interests = list(child.interests if child and child.interests else ["animals"])
    language = session.teaching_language or (child.preferred_language if child else "en")

    state = compute_adaptive_state(
        attempts=attempts,
        min_difficulty=min_diff,
        max_difficulty=max_diff,
        current_difficulty=override_difficulty or session.current_difficulty or 1,
        current_assistance=session.current_assistance_level or 0,
        thresholds=thresholds,
    )
    if override_difficulty is not None:
        state["new_difficulty"] = override_difficulty
        state["strategy"] = "therapist_difficulty_override"
        state["rationale"] = f"Therapist set difficulty to level {override_difficulty}."

    candidates = get_questions_for_objective(
        objective_id=objective_id,
        permitted_activities=permitted_activities if not override_activity_type else [override_activity_type],
        language=language,
    )

    # Also allow secondary objectives ONLY if primary has >=3 attempts and child isn't struggling
    if (
        not override_activity_type
        and plan
        and plan.secondary_objective_ids
        and len(attempts) >= 3
        and state["last_outcome"] in {"independent_correct", "assisted_correct"}
    ):
        for sec_obj in plan.secondary_objective_ids:
            sec_items = get_questions_for_objective(sec_obj, permitted_activities, language)
            candidates.extend(sec_items)

    used_ids = set(state["used_question_ids"])
    last_qid = state["last_question_id"]

    # Special adaptive branching for Demonstration & Core Emotion Recognition rule:
    # 1. Start emotion_recognition sessions cleanly with 3-choice "Which face is happy?" when permitted
    chosen: Optional[Dict[str, Any]] = None
    if len(attempts) == 0 and objective_id == "emotion_recognition" and override_activity_type is None:
        for q in candidates:
            if q["questionId"] == "q_emo_happy_3choice":
                chosen = q
                break

    # 2. If child missed an emotion question -> immediately present simplified 2-choice "Can you find the smiling face?"
    if chosen is None and state["last_outcome"] == "incorrect" and "q_emo_smiling_2choice" not in used_ids:
        for q in candidates:
            if q["questionId"] == "q_emo_smiling_2choice":
                chosen = q
                break

    # If child succeeded on simplified smiling face or baseline happy -> prefer interest-themed follow-up!
    if chosen is None and state["last_outcome"] in {"independent_correct", "assisted_correct"}:
        # First check interest-matching unused question
        for q in candidates:
            if q["questionId"] in used_ids:
                continue
            if any(interest in (q.get("tags") or []) or q.get("themeTag") == interest for interest in interests):
                if q["questionId"] != "q_emo_smiling_2choice":
                    chosen = q
                    break

    # Otherwise score candidates deterministically
    if chosen is None:
        def score_candidate(q: Dict[str, Any]) -> Tuple[int, int, int, int]:
            qid = q["questionId"]
            not_last = 1 if qid != last_qid else 0
            unused = 1 if qid not in used_ids else 0
            # Avoid giving simplified fallback if child already got baseline right on first try
            avoid_unneeded_simplify = 0 if (qid == "q_emo_smiling_2choice" and state["last_outcome"] == "independent_correct") else 1
            diff_closeness = -abs(q["difficulty"] - state["new_difficulty"])
            interest_match = 1 if any(i in (q.get("tags") or []) or q.get("themeTag") == i for i in interests) else 0
            return (not_last, unused, avoid_unneeded_simplify, interest_match * 2 + diff_closeness)

        chosen = max(candidates, key=score_candidate)

    adapted = personalise_question_dict(chosen, child, state, language)
    # Give unique instance id if repeated after exhausting bank
    if adapted["questionId"] in used_ids:
        adapted["questionId"] = f"{adapted['questionId']}_r{len(attempts) + 1}"

    adapted["generationSource"] = "offline_adaptive"
    adapted["fallbackUsed"] = False
    payload = NextQuestionPayload(**adapted)
    return payload, state
