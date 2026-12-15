"""Strict AI output and validation schemas."""

from typing import Any, Dict, List, Literal, Optional

from pydantic import BaseModel, Field, model_validator


ActivityType = Literal[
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
]


class AnswerOption(BaseModel):
    id: str = Field(..., min_length=1, max_length=64)
    label: str = Field(..., min_length=1, max_length=120)
    assetId: str = Field(default="default_card", max_length=120)
    color: Optional[str] = Field(default=None, max_length=40)
    description: Optional[str] = Field(default=None, max_length=240)
    storyOutcome: Optional[str] = Field(default=None, max_length=300)


class NextQuestionPayload(BaseModel):
    """Exact structured AI next-question schema required by Section 16."""

    questionId: str = Field(..., min_length=2, max_length=80)
    objectiveId: str = Field(..., min_length=2, max_length=80)
    skillId: str = Field(..., min_length=2, max_length=80)
    activityType: ActivityType
    questionText: str = Field(..., min_length=3, max_length=320)
    spokenInstruction: str = Field(..., min_length=3, max_length=400)
    difficulty: int = Field(..., ge=1, le=5)
    answerOptions: List[AnswerOption] = Field(default_factory=list, max_length=8)
    correctAnswer: str = Field(..., max_length=120)
    acceptableAnswers: List[str] = Field(default_factory=list, max_length=10)
    illustrationAssetId: str = Field(default="buddy_happy", max_length=120)
    hint: str = Field(default="", max_length=300)
    explanation: str = Field(default="", max_length=400)
    assistanceLevel: int = Field(default=0, ge=0, le=4)
    adaptationStrategy: str = Field(..., min_length=2, max_length=140)
    educationalRationale: str = Field(..., min_length=3, max_length=500)
    intendedSkillObservation: str = Field(..., min_length=3, max_length=320)
    evidenceReferences: List[str] = Field(default_factory=list, max_length=12)
    uncertaintyLevel: Literal["low", "moderate", "high"] = "low"

    # Extra metadata for interactive activity rendering and provenance
    presentationFormat: str = Field(default="visual_cards", max_length=64)
    themeTag: str = Field(default="general", max_length=64)
    activityData: Dict[str, Any] = Field(default_factory=dict)
    generationSource: Literal["grok_ai", "gemini_ai", "offline_adaptive", "simulated_replay"] = "offline_adaptive"
    fallbackUsed: bool = False
    fallbackReason: Optional[str] = None
    hypothesisTested: Optional[str] = None

    @model_validator(mode="after")
    def validate_answer_consistency(self) -> "NextQuestionPayload":
        # Objective-based interactive tasks (memory_match, drag_drop, routine_sequencing,
        # picture_communication, therapist_real_world) may use activityData completion rules;
        # choice-based tasks must keep correctAnswer coherent when answerOptions exist.
        if self.answerOptions and self.activityType in {
            "emotion_explorer",
            "social_story",
            "object_recognition",
            "virtual_social_scenario",
        }:
            option_ids = {opt.id for opt in self.answerOptions}
            if self.correctAnswer not in option_ids and self.correctAnswer != "any_appropriate":
                if self.acceptableAnswers:
                    valid_any = any(ans in option_ids for ans in self.acceptableAnswers)
                    if not valid_any:
                        raise ValueError("correctAnswer or acceptableAnswers must match an answerOption id")
                else:
                    raise ValueError("correctAnswer must exist inside answerOptions")
        if self.correctAnswer and self.correctAnswer not in self.acceptableAnswers:
            self.acceptableAnswers = [self.correctAnswer, *self.acceptableAnswers]
        return self


class AIStatusResponse(BaseModel):
    active_provider: str
    ai_enabled: bool
    grok_configured: bool
    grok_model: str
    gemini_configured: bool
    gemini_model: str
    offline_fallback_ready: bool = True
    strict_objective_lock: bool = True
    default_thresholds: Dict[str, Any]


class AIConfigUpdate(BaseModel):
    active_provider: Literal["grok", "gemini", "offline"]
    ai_enabled: bool = True
    grok_model: Optional[str] = None
    gemini_model: Optional[str] = None
    timeout_seconds: Optional[float] = Field(default=None, ge=2.0, le=60.0)
    max_retries: Optional[int] = Field(default=None, ge=0, le=3)
    strict_objective_lock: Optional[bool] = None
    default_thresholds: Optional[Dict[str, Any]] = None
