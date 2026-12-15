"""Child profile and consent schemas."""

from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class ChildProfileCreate(BaseModel):
    participant_id: Optional[str] = Field(default=None, max_length=64)
    display_name: str = Field(..., min_length=1, max_length=120)
    age_range: str = Field(default="6-8 years", max_length=40)
    preferred_language: str = Field(default="en", pattern="^(en|kn|hi|ta)$")
    communication_method: str = Field(default="touch_and_voice", max_length=64)
    interests: List[str] = Field(default_factory=lambda: ["animals"])
    favourite_animals: List[str] = Field(default_factory=list)
    favourite_colours: List[str] = Field(default_factory=list)
    favourite_objects: List[str] = Field(default_factory=list)
    favourite_activities: List[str] = Field(default_factory=list)
    reading_preferences: Dict[str, Any] = Field(default_factory=dict)
    audio_preferences: Dict[str, Any] = Field(default_factory=dict)
    sensory_preferences: Dict[str, Any] = Field(default_factory=dict)
    accessibility_requirements: Dict[str, Any] = Field(default_factory=dict)
    learning_objectives: List[str] = Field(default_factory=lambda: ["emotion_recognition"])
    min_difficulty: int = Field(default=1, ge=1, le=5)
    max_difficulty: int = Field(default=3, ge=1, le=5)
    guardian_consent_status: str = Field(default="verified", max_length=32)
    therapist_notes: str = Field(default="", max_length=2000)
    is_simulated: bool = False


class ChildProfileUpdate(BaseModel):
    display_name: Optional[str] = Field(default=None, min_length=1, max_length=120)
    age_range: Optional[str] = Field(default=None, max_length=40)
    preferred_language: Optional[str] = Field(default=None, pattern="^(en|kn|hi|ta)$")
    communication_method: Optional[str] = None
    interests: Optional[List[str]] = None
    favourite_animals: Optional[List[str]] = None
    favourite_colours: Optional[List[str]] = None
    favourite_objects: Optional[List[str]] = None
    favourite_activities: Optional[List[str]] = None
    reading_preferences: Optional[Dict[str, Any]] = None
    audio_preferences: Optional[Dict[str, Any]] = None
    sensory_preferences: Optional[Dict[str, Any]] = None
    accessibility_requirements: Optional[Dict[str, Any]] = None
    learning_objectives: Optional[List[str]] = None
    min_difficulty: Optional[int] = Field(default=None, ge=1, le=5)
    max_difficulty: Optional[int] = Field(default=None, ge=1, le=5)
    guardian_consent_status: Optional[str] = None
    therapist_notes: Optional[str] = None


class ConsentUpdate(BaseModel):
    guardian_consent_granted: bool = True
    child_assent_status: str = "assented"
    camera_gesture_permitted: bool = False
    mic_speech_permitted: bool = False
    recorded_by: str = "Therapist"
    notes: str = ""


class ChildProfileOut(BaseModel):
    id: str
    participant_id: str
    display_name: str
    age_range: str
    preferred_language: str
    communication_method: str
    interests: List[str]
    favourite_animals: List[str]
    favourite_colours: List[str]
    favourite_objects: List[str]
    favourite_activities: List[str]
    reading_preferences: Dict[str, Any]
    audio_preferences: Dict[str, Any]
    sensory_preferences: Dict[str, Any]
    accessibility_requirements: Dict[str, Any]
    learning_objectives: List[str]
    min_difficulty: int
    max_difficulty: int
    guardian_consent_status: str
    therapist_notes: str
    is_simulated: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
