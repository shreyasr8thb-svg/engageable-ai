"""Session planning, runtime interaction, and override schemas."""

from datetime import datetime
from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field


class SessionPlanCreate(BaseModel):
    child_id: str
    therapist_id: str = "th_demo"
    title: str = Field(..., min_length=2, max_length=180)
    natural_language_goal: str = Field(default="", max_length=1500)
    primary_objective_id: str = Field(..., min_length=2, max_length=64)
    secondary_objective_ids: List[str] = Field(default_factory=list)
    duration_minutes: int = Field(default=15, ge=3, le=60)
    num_activities: int = Field(default=5, ge=2, le=20)
    starting_difficulty: int = Field(default=1, ge=1, le=5)
    max_difficulty: int = Field(default=3, ge=1, le=5)
    teaching_language: str = Field(default="en", pattern="^(en|kn|hi|ta)$")
    communication_methods: List[str] = Field(default_factory=lambda: ["touch", "visual_cards", "voice"])
    permitted_question_types: List[str] = Field(
        default_factory=lambda: ["emotion_explorer", "social_story", "object_recognition"]
    )
    permitted_assistance_methods: List[str] = Field(
        default_factory=lambda: ["visual_cue", "reduced_choices", "simplified_audio", "demonstration"]
    )
    child_interests: List[str] = Field(default_factory=list)
    processing_time_seconds: int = Field(default=15, ge=5, le=120)
    break_interval_questions: int = Field(default=5, ge=2, le=20)
    animation_enabled: bool = True
    audio_enabled: bool = True
    mascot_enabled: bool = True
    rewards_enabled: bool = True
    adaptive_thresholds: Dict[str, Any] = Field(
        default_factory=lambda: {
            "incorrect_to_simplify": 2,
            "correct_to_advance": 3,
            "inactivity_cue_seconds": 15,
            "struggle_to_offer_break": 3,
        }
    )
    planned_steps: List[Dict[str, Any]] = Field(default_factory=list)
    status: Literal["draft", "approved", "template"] = "draft"
    ai_generation_source: str = "offline_adaptive"
    is_template: bool = False


class SessionPlanGenerateRequest(BaseModel):
    child_id: str
    natural_language_goal: str = Field(..., min_length=4, max_length=1500)
    template_id: Optional[str] = None
    duration_minutes: int = Field(default=15, ge=3, le=60)
    num_activities: int = Field(default=5, ge=2, le=15)
    starting_difficulty: int = Field(default=1, ge=1, le=5)
    max_difficulty: int = Field(default=3, ge=1, le=5)
    teaching_language: Optional[str] = None
    permitted_question_types: Optional[List[str]] = None
    processing_time_seconds: int = Field(default=15, ge=5, le=120)
    worksheet_text: Optional[str] = Field(default=None, max_length=6000)


class SessionStartRequest(BaseModel):
    session_plan_id: Optional[str] = None
    child_id: str
    therapist_id: str = "th_demo"
    mode: Literal["grok", "gemini", "offline_adaptive", "simulated_replay"] = "offline_adaptive"
    objective_id: Optional[str] = None
    teaching_language: Optional[str] = None
    audio_enabled: bool = True
    mascot_enabled: bool = True
    rewards_enabled: bool = True
    demo_scenario: Optional[str] = None


class ChildResponseSubmit(BaseModel):
    question_id: str
    response_value: str = Field(default="", max_length=500)
    response_method: Literal[
        "touch",
        "mouse",
        "keyboard",
        "picture_selection",
        "drag_drop",
        "spoken",
        "yes_no",
        "matching",
        "gesture",
        "therapist_confirmed",
        "none",
    ] = "touch"
    response_time_ms: int = Field(default=2500, ge=0, le=600000)
    hint_used: bool = False
    retry_count: int = Field(default=0, ge=0, le=20)
    audio_replayed: bool = False
    speech_confidence: Optional[float] = Field(default=None, ge=0.0, le=1.0)
    outcome_override: Optional[
        Literal["uncertain", "skipped", "break_requested", "stop_requested", "not_measurable", "completed_unverified"]
    ] = None


class TherapistOverrideRequest(BaseModel):
    action: Literal[
        "set_difficulty",
        "toggle_audio",
        "switch_activity",
        "confirm_human_prompt",
        "offer_break",
    ]
    difficulty: Optional[int] = Field(default=None, ge=1, le=5)
    audio_enabled: Optional[bool] = None
    activity_type: Optional[str] = None
    notes: Optional[str] = None


class SessionEndRequest(BaseModel):
    stop_reason: str = "completed_normally"
    initiated_by: Literal["child", "therapist", "system"] = "therapist"
