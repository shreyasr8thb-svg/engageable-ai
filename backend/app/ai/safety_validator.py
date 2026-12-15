"""Strict Pydantic, curriculum, and safety validation for external AI responses."""

import json
import re
from typing import Any, Dict, List, Optional, Tuple

from app.ai.prompts import ALLOWED_ASSET_IDS
from app.schemas.ai_schemas import NextQuestionPayload


# Prohibited diagnostic, clinical, or stigmatising language
BANNED_DIAGNOSTIC_TERMS = [
    "autism",
    "autistic",
    "adhd",
    "mental retardation",
    "retarded",
    "iq ",
    "low intelligence",
    "intellectually impaired",
    "cognitive disorder",
    "memory disorder",
    "emotionally disturbed",
    "emotionally impaired",
    "diagnos",
    "psychiatric",
    "schizo",
    "idiot",
    "stupid",
    "dumb",
    "failure child",
    "punish",
]


def extract_json_object(raw_text: str) -> Dict[str, Any]:
    """Safely extract a JSON object from raw model output."""
    text = (raw_text or "").strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text)
        text = re.sub(r"\s*```$", "", text)
    start = text.find("{")
    end = text.rfind("}")
    if start == -1 or end == -1 or end <= start:
        raise ValueError("No valid JSON object found in AI response")
    return json.loads(text[start : end + 1])


def contains_banned_diagnostic_content(text: str) -> Optional[str]:
    lower = f" {(text or '').lower()} "
    for term in BANNED_DIAGNOSTIC_TERMS:
        if term in lower:
            return term.strip()
    return None


def validate_ai_next_question(
    raw_data: Dict[str, Any],
    approved_objectives: List[str],
    permitted_activities: List[str],
    min_difficulty: int,
    max_difficulty: int,
    avoid_question_ids: Optional[List[str]] = None,
) -> Tuple[Optional[NextQuestionPayload], Optional[str]]:
    """Validate AI output strictly against schema, curriculum lock, difficulty bounds, and safety rules."""
    try:
        # Normalise asset IDs safely so unknown SVG ids never break rendering
        if raw_data.get("illustrationAssetId") not in ALLOWED_ASSET_IDS:
            raw_data["illustrationAssetId"] = "buddy_happy"
        for opt in raw_data.get("answerOptions", []) or []:
            if isinstance(opt, dict) and opt.get("assetId") not in ALLOWED_ASSET_IDS:
                opt["assetId"] = "buddy_happy"

        # Clamp or validate difficulty strictly
        diff = int(raw_data.get("difficulty", min_difficulty))
        if diff < min_difficulty or diff > max_difficulty:
            return None, f"Difficulty {diff} outside therapist bounds [{min_difficulty}, {max_difficulty}]"

        # Enforce strict objective preservation
        obj_id = raw_data.get("objectiveId")
        if obj_id not in approved_objectives:
            return None, f"Objective '{obj_id}' outside approved objectives {approved_objectives}"

        # Enforce permitted activity types if specified
        act_type = raw_data.get("activityType")
        if permitted_activities and act_type not in permitted_activities:
            return None, f"Activity '{act_type}' not in permitted activities {permitted_activities}"

        # Prevent repeating exact same question id
        if avoid_question_ids and raw_data.get("questionId") in avoid_question_ids:
            raw_data["questionId"] = f"{raw_data.get('questionId')}_v{len(avoid_question_ids) + 1}"

        # Check all text fields for banned diagnostic/unsafe language or HTML/script tags
        combined_text = " ".join(
            [
                str(raw_data.get("questionText", "")),
                str(raw_data.get("spokenInstruction", "")),
                str(raw_data.get("hint", "")),
                str(raw_data.get("explanation", "")),
                str(raw_data.get("educationalRationale", "")),
                str(raw_data.get("intendedSkillObservation", "")),
            ]
        )
        banned = contains_banned_diagnostic_content(combined_text)
        if banned:
            return None, f"Rejected unsafe/diagnostic language containing '{banned}'"
        if "<script" in combined_text.lower() or "<iframe" in combined_text.lower():
            return None, "Rejected HTML/script content in AI output"

        payload = NextQuestionPayload(**raw_data)
        return payload, None
    except Exception as exc:
        return None, f"Schema validation error: {exc}"
