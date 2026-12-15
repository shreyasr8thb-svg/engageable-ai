"""Baseline comparison schemas."""

from typing import Optional
from pydantic import BaseModel, Field


class BaselineCreateRequest(BaseModel):
    child_id: str
    objective_id: str = "emotion_recognition"
    label: str = Field(default="Traditional Therapist-Led Session", max_length=160)
    session_date: str = Field(..., max_length=32)
    meaningful_participation_minutes: Optional[float] = Field(default=None, ge=0.0, le=180.0)
    meaningful_participation_status: str = Field(default="therapist_confirmed", pattern="^(measured|estimated|therapist_confirmed|unknown)$")
    independent_task_rate: Optional[float] = Field(default=None, ge=0.0, le=100.0)
    activity_completion_rate: Optional[float] = Field(default=None, ge=0.0, le=100.0)
    confirmed_human_prompts: Optional[int] = Field(default=None, ge=0, le=500)
    automated_digital_prompts: int = Field(default=0, ge=0, le=500)
    prep_time_minutes: Optional[float] = Field(default=None, ge=0.0, le=240.0)
    doc_time_minutes: Optional[float] = Field(default=None, ge=0.0, le=240.0)
    condition_notes: str = Field(default="", max_length=1000)
    is_simulated: bool = False
