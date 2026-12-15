"""Smart Session Planner: converts natural language therapist goals and worksheets into structured plans."""

from typing import Any, Dict, List, Optional

from app.adaptive_engine.question_bank import get_questions_for_objective
from app.models.entities import ChildProfile


OBJECTIVE_KEYWORDS: Dict[str, List[str]] = {
    "emotion_recognition": ["emotion", "happy", "sad", "angry", "fear", "surprise", "feeling", "facial expression"],
    "social_understanding": ["social", "friend", "share", "turn", "playground", "kind", "peer", "pencil"],
    "communication": ["communicat", "speak", "talk", "request", "ask for help", "picture card", "aac", "water"],
    "daily_routine_sequencing": ["routine", "brush", "wash", "sequence", "order", "morning", "school bag", "steps"],
    "colour_recognition": ["colour", "color", "red", "blue", "yellow", "green", "sort"],
    "shape_recognition": ["shape", "circle", "triangle", "square", "star", "match"],
    "memory_practice": ["memory", "remember", "recall", "pair", "matching cards"],
    "attention_support": ["attention", "focus", "calm", "sustained"],
    "object_identification": ["object", "identify", "train", "car", "animal", "rocket"],
    "language_comprehension": ["language", "word", "comprehension", "understand", "instruction"],
    "basic_mathematics": ["math", "count", "number", "add", "quantity"],
    "problem_solving": ["problem", "pattern", "puzzle", "solve"],
    "everyday_life_skills": ["life skill", "shop", "bus", "home", "classroom", "safety"],
}


def infer_objectives_from_text(goal_text: str, template_id: Optional[str] = None) -> tuple[str, List[str]]:
    """Map therapist natural-language text (or selected template) to approved objectives."""
    if template_id and template_id in OBJECTIVE_KEYWORDS:
        primary = template_id
    else:
        primary = "emotion_recognition"

    lower = (goal_text or "").lower()
    scores: Dict[str, int] = {}
    for obj_id, keywords in OBJECTIVE_KEYWORDS.items():
        hits = sum(1 for kw in keywords if kw in lower)
        if hits > 0:
            scores[obj_id] = hits

    if not template_id and scores:
        sorted_objs = sorted(scores.items(), key=lambda kv: kv[1], reverse=True)
        primary = sorted_objs[0][0]
        secondary = [k for k, _ in sorted_objs[1:3]]
        return primary, secondary

    secondary = [k for k, v in sorted(scores.items(), key=lambda kv: kv[1], reverse=True) if k != primary][:2]
    return primary, secondary


def build_offline_session_plan(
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
    """Generate a structured, editable session plan deterministically."""
    combined_text = f"{goal_text}\n{worksheet_text or ''}".strip()
    primary_obj, secondary_objs = infer_objectives_from_text(combined_text, template_id)
    lang = teaching_language or child.preferred_language or "en"

    bank_items = get_questions_for_objective(
        primary_obj,
        permitted_activities=permitted_question_types,
        language=lang,
    )
    if not permitted_question_types:
        permitted_types = list(dict.fromkeys(q["activityType"] for q in bank_items))
        if primary_obj == "emotion_recognition" and "social_story" not in permitted_types:
            permitted_types.append("social_story")
    else:
        permitted_types = permitted_question_types

    planned_steps: List[Dict[str, Any]] = []
    for idx in range(num_activities):
        q = bank_items[idx % len(bank_items)]
        step_diff = min(max_difficulty, max(starting_difficulty, starting_difficulty + (idx // 2)))
        planned_steps.append(
            {
                "step": idx + 1,
                "activity_type": q["activityType"],
                "focus": q["intendedSkillObservation"] or q["questionText"],
                "difficulty": step_diff,
                "objective_id": primary_obj if idx < max(2, num_activities - 1) or not secondary_objs else secondary_objs[0],
                "adaptive_note": "Dynamically branches based on child's live response",
            }
        )

    title_prefix = primary_obj.replace("_", " ").title()
    return {
        "title": f"{title_prefix} — Adaptive Session Plan",
        "natural_language_goal": goal_text,
        "primary_objective_id": primary_obj,
        "secondary_objective_ids": secondary_objs,
        "duration_minutes": duration_minutes,
        "num_activities": num_activities,
        "starting_difficulty": starting_difficulty,
        "max_difficulty": max(starting_difficulty, max_difficulty),
        "teaching_language": lang,
        "communication_methods": ["touch", "visual_cards", "voice"],
        "permitted_question_types": permitted_types,
        "permitted_assistance_methods": ["visual_cue", "reduced_choices", "simplified_audio", "demonstration"],
        "child_interests": list(child.interests or ["animals"]),
        "processing_time_seconds": processing_time_seconds,
        "break_interval_questions": max(3, min(8, num_activities)),
        "planned_steps": planned_steps,
        "status": "draft",
        "ai_generation_source": "offline_adaptive",
    }
