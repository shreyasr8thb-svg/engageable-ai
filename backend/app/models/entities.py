"""Core SQLAlchemy entity models covering all clinical-support & adaptive data structures."""

from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from uuid import uuid4

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database.session import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def new_id(prefix: str = "") -> str:
    uid = uuid4().hex[:12]
    return f"{prefix}_{uid}" if prefix else uid


class Therapist(Base):
    __tablename__ = "therapists"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: new_id("th"))
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(120))
    password_hash: Mapped[str] = mapped_column(String(256))
    role: Mapped[str] = mapped_column(String(64), default="Behavioral Therapist")
    clinic_name: Mapped[str] = mapped_column(String(160), default="EngageAble Support Center")
    is_demo: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class ChildProfile(Base):
    __tablename__ = "child_profiles"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: new_id("ch"))
    participant_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    display_name: Mapped[str] = mapped_column(String(120))
    age_range: Mapped[str] = mapped_column(String(40), default="6-8 years")
    preferred_language: Mapped[str] = mapped_column(String(16), default="en")
    communication_method: Mapped[str] = mapped_column(String(64), default="touch_and_voice")
    interests: Mapped[List[str]] = mapped_column(JSON, default=list)
    favourite_animals: Mapped[List[str]] = mapped_column(JSON, default=list)
    favourite_colours: Mapped[List[str]] = mapped_column(JSON, default=list)
    favourite_objects: Mapped[List[str]] = mapped_column(JSON, default=list)
    favourite_activities: Mapped[List[str]] = mapped_column(JSON, default=list)
    reading_preferences: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    audio_preferences: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    sensory_preferences: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    accessibility_requirements: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    learning_objectives: Mapped[List[str]] = mapped_column(JSON, default=list)
    min_difficulty: Mapped[int] = mapped_column(Integer, default=1)
    max_difficulty: Mapped[int] = mapped_column(Integer, default=4)
    guardian_consent_status: Mapped[str] = mapped_column(String(32), default="verified")
    therapist_notes: Mapped[str] = mapped_column(Text, default="")
    is_simulated: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class ConsentRecord(Base):
    __tablename__ = "consent_records"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: new_id("con"))
    child_id: Mapped[str] = mapped_column(ForeignKey("child_profiles.id", ondelete="CASCADE"), index=True)
    participant_id: Mapped[str] = mapped_column(String(64), index=True)
    guardian_consent_granted: Mapped[bool] = mapped_column(Boolean, default=True)
    child_assent_status: Mapped[str] = mapped_column(String(32), default="assented")
    camera_gesture_permitted: Mapped[bool] = mapped_column(Boolean, default=False)
    mic_speech_permitted: Mapped[bool] = mapped_column(Boolean, default=False)
    recorded_by: Mapped[str] = mapped_column(String(120), default="Therapist")
    notes: Mapped[str] = mapped_column(Text, default="")
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class LearningObjective(Base):
    __tablename__ = "learning_objectives"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    code: Mapped[str] = mapped_column(String(64), unique=True)
    title: Mapped[str] = mapped_column(String(160))
    domain: Mapped[str] = mapped_column(String(64))
    description: Mapped[str] = mapped_column(Text)
    target_skills: Mapped[List[str]] = mapped_column(JSON, default=list)
    default_activity_types: Mapped[List[str]] = mapped_column(JSON, default=list)


class Activity(Base):
    __tablename__ = "activities"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    activity_type: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(160))
    domain: Mapped[str] = mapped_column(String(64))
    description: Mapped[str] = mapped_column(Text)
    supported_objectives: Mapped[List[str]] = mapped_column(JSON, default=list)
    config_schema: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)


class SessionPlan(Base):
    __tablename__ = "session_plans"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: new_id("plan"))
    child_id: Mapped[str] = mapped_column(ForeignKey("child_profiles.id", ondelete="CASCADE"), index=True)
    therapist_id: Mapped[str] = mapped_column(String(64), default="th_demo")
    title: Mapped[str] = mapped_column(String(180))
    natural_language_goal: Mapped[str] = mapped_column(Text, default="")
    primary_objective_id: Mapped[str] = mapped_column(String(64), index=True)
    secondary_objective_ids: Mapped[List[str]] = mapped_column(JSON, default=list)
    duration_minutes: Mapped[int] = mapped_column(Integer, default=15)
    num_activities: Mapped[int] = mapped_column(Integer, default=5)
    starting_difficulty: Mapped[int] = mapped_column(Integer, default=1)
    max_difficulty: Mapped[int] = mapped_column(Integer, default=3)
    teaching_language: Mapped[str] = mapped_column(String(16), default="en")
    communication_methods: Mapped[List[str]] = mapped_column(JSON, default=lambda: ["touch", "visual_cards", "voice"])
    permitted_question_types: Mapped[List[str]] = mapped_column(JSON, default=lambda: ["emotion_explorer", "social_story", "object_recognition"])
    permitted_assistance_methods: Mapped[List[str]] = mapped_column(JSON, default=lambda: ["visual_cue", "reduced_choices", "simplified_audio", "demonstration"])
    child_interests: Mapped[List[str]] = mapped_column(JSON, default=list)
    processing_time_seconds: Mapped[int] = mapped_column(Integer, default=15)
    break_interval_questions: Mapped[int] = mapped_column(Integer, default=5)
    animation_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    audio_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    mascot_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    rewards_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    adaptive_thresholds: Mapped[Dict[str, Any]] = mapped_column(
        JSON,
        default=lambda: {
            "incorrect_to_simplify": 2,
            "correct_to_advance": 3,
            "inactivity_cue_seconds": 15,
            "struggle_to_offer_break": 3,
        },
    )
    planned_steps: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list)
    status: Mapped[str] = mapped_column(String(32), default="draft")  # draft | approved | template
    ai_generation_source: Mapped[str] = mapped_column(String(64), default="offline_adaptive")
    is_template: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class Question(Base):
    __tablename__ = "questions"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: new_id("q"))
    objective_id: Mapped[str] = mapped_column(String(64), index=True)
    skill_id: Mapped[str] = mapped_column(String(64), index=True)
    activity_type: Mapped[str] = mapped_column(String(64), index=True)
    difficulty: Mapped[int] = mapped_column(Integer, default=1)
    question_text: Mapped[str] = mapped_column(Text)
    spoken_instruction: Mapped[str] = mapped_column(Text)
    answer_options: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list)
    correct_answer: Mapped[str] = mapped_column(String(256))
    acceptable_answers: Mapped[List[str]] = mapped_column(JSON, default=list)
    illustration_asset_id: Mapped[str] = mapped_column(String(120), default="buddy_happy")
    theme_tag: Mapped[str] = mapped_column(String(64), default="general")
    visual_complexity: Mapped[str] = mapped_column(String(32), default="low")
    choice_count: Mapped[int] = mapped_column(Integer, default=3)
    hint: Mapped[str] = mapped_column(Text, default="")
    explanation: Mapped[str] = mapped_column(Text, default="")
    assistance_level: Mapped[int] = mapped_column(Integer, default=0)
    metadata_json: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class TherapySession(Base):
    __tablename__ = "sessions"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: new_id("sess"))
    session_plan_id: Mapped[Optional[str]] = mapped_column(ForeignKey("session_plans.id", ondelete="SET NULL"), nullable=True)
    child_id: Mapped[str] = mapped_column(ForeignKey("child_profiles.id", ondelete="CASCADE"), index=True)
    participant_id: Mapped[str] = mapped_column(String(64), index=True)
    therapist_id: Mapped[str] = mapped_column(String(64), default="th_demo")
    mode: Mapped[str] = mapped_column(String(32), default="offline_adaptive")  # grok | gemini | offline_adaptive | simulated_replay
    status: Mapped[str] = mapped_column(String(32), default="active")  # planned | active | paused | break | completed | stopped
    active_objective_id: Mapped[str] = mapped_column(String(64), default="emotion_recognition")
    current_question_index: Mapped[int] = mapped_column(Integer, default=0)
    current_difficulty: Mapped[int] = mapped_column(Integer, default=1)
    current_assistance_level: Mapped[int] = mapped_column(Integer, default=0)
    current_question_json: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON, nullable=True)
    audio_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    mascot_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    rewards_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    teaching_language: Mapped[str] = mapped_column(String(16), default="en")
    break_count: Mapped[int] = mapped_column(Integer, default=0)
    confirmed_human_prompts: Mapped[int] = mapped_column(Integer, default=0)
    stop_reason: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    is_simulated: Mapped[bool] = mapped_column(Boolean, default=False)
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    paused_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    ended_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    duration_seconds: Mapped[int] = mapped_column(Integer, default=0)


class QuestionAttempt(Base):
    __tablename__ = "question_attempts"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: new_id("att"))
    session_id: Mapped[str] = mapped_column(ForeignKey("sessions.id", ondelete="CASCADE"), index=True)
    question_id: Mapped[str] = mapped_column(String(64), index=True)
    participant_id: Mapped[str] = mapped_column(String(64), index=True)
    objective_id: Mapped[str] = mapped_column(String(64), index=True)
    skill_id: Mapped[str] = mapped_column(String(64), index=True)
    activity_type: Mapped[str] = mapped_column(String(64))
    presentation_format: Mapped[str] = mapped_column(String(64), default="visual_cards")
    question_text: Mapped[str] = mapped_column(Text, default="")
    difficulty_level: Mapped[int] = mapped_column(Integer, default=1)
    assistance_level: Mapped[int] = mapped_column(Integer, default=0)
    response_value: Mapped[str] = mapped_column(Text, default="")
    response_method: Mapped[str] = mapped_column(String(64), default="touch")
    response_time_ms: Mapped[int] = mapped_column(Integer, default=0)
    correctness: Mapped[str] = mapped_column(String(32), default="uncertain")
    # independent_correct | assisted_correct | incorrect | uncertain | skipped | break_requested | stop_requested | not_measurable
    hint_used: Mapped[bool] = mapped_column(Boolean, default=False)
    retry_count: Mapped[int] = mapped_column(Integer, default=0)
    audio_replayed: Mapped[bool] = mapped_column(Boolean, default=False)
    ai_adaptation_strategy: Mapped[str] = mapped_column(String(120), default="baseline_start")
    ai_rationale: Mapped[str] = mapped_column(Text, default="")
    generation_source: Mapped[str] = mapped_column(String(64), default="offline_adaptive")
    presented_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    responded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class ResponseRecord(Base):
    __tablename__ = "responses"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: new_id("resp"))
    attempt_id: Mapped[str] = mapped_column(ForeignKey("question_attempts.id", ondelete="CASCADE"), index=True)
    session_id: Mapped[str] = mapped_column(ForeignKey("sessions.id", ondelete="CASCADE"), index=True)
    question_id: Mapped[str] = mapped_column(String(64))
    participant_id: Mapped[str] = mapped_column(String(64))
    raw_input: Mapped[str] = mapped_column(Text, default="")
    input_method: Mapped[str] = mapped_column(String(64), default="touch")
    speech_confidence: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    outcome_category: Mapped[str] = mapped_column(String(32))
    response_time_ms: Mapped[int] = mapped_column(Integer, default=0)
    evidence_status: Mapped[str] = mapped_column(String(32), default="measured")  # measured | estimated | therapist_confirmed | unknown
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class SkillProfile(Base):
    __tablename__ = "skill_profiles"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: new_id("sk"))
    child_id: Mapped[str] = mapped_column(ForeignKey("child_profiles.id", ondelete="CASCADE"), index=True)
    participant_id: Mapped[str] = mapped_column(String(64), index=True)
    objective_id: Mapped[str] = mapped_column(String(64), index=True)
    skill_id: Mapped[str] = mapped_column(String(64), index=True)
    total_attempts: Mapped[int] = mapped_column(Integer, default=0)
    independent_correct: Mapped[int] = mapped_column(Integer, default=0)
    assisted_correct: Mapped[int] = mapped_column(Integer, default=0)
    incorrect_responses: Mapped[int] = mapped_column(Integer, default=0)
    uncertain_responses: Mapped[int] = mapped_column(Integer, default=0)
    skipped_responses: Mapped[int] = mapped_column(Integer, default=0)
    assistance_level: Mapped[int] = mapped_column(Integer, default=0)
    difficulty_level: Mapped[int] = mapped_column(Integer, default=1)
    avg_response_latency_ms: Mapped[float] = mapped_column(Float, default=0.0)
    recent_performance_history: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list)
    estimated_mastery: Mapped[float] = mapped_column(Float, default=0.0)
    evidence_count: Mapped[int] = mapped_column(Integer, default=0)
    evidence_sufficiency: Mapped[str] = mapped_column(String(32), default="insufficient")
    possible_learning_barriers: Mapped[List[str]] = mapped_column(JSON, default=list)
    effective_teaching_strategies: Mapped[List[str]] = mapped_column(JSON, default=list)
    format_performance: Mapped[Dict[str, Dict[str, int]]] = mapped_column(JSON, default=dict)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class AdaptationEvent(Base):
    __tablename__ = "adaptation_events"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: new_id("adp"))
    session_id: Mapped[str] = mapped_column(ForeignKey("sessions.id", ondelete="CASCADE"), index=True)
    participant_id: Mapped[str] = mapped_column(String(64), index=True)
    question_id: Mapped[str] = mapped_column(String(64))
    trigger_reason: Mapped[str] = mapped_column(String(120))
    previous_strategy: Mapped[str] = mapped_column(String(120), default="standard")
    new_strategy: Mapped[str] = mapped_column(String(120))
    previous_difficulty: Mapped[int] = mapped_column(Integer, default=1)
    new_difficulty: Mapped[int] = mapped_column(Integer, default=1)
    previous_assistance: Mapped[int] = mapped_column(Integer, default=0)
    new_assistance: Mapped[int] = mapped_column(Integer, default=0)
    hypothesis_tested: Mapped[str] = mapped_column(String(160), default="")
    educational_rationale: Mapped[str] = mapped_column(Text, default="")
    generation_source: Mapped[str] = mapped_column(String(64), default="offline_adaptive")
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class AssistanceEvent(Base):
    __tablename__ = "assistance_events"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: new_id("ast"))
    session_id: Mapped[str] = mapped_column(ForeignKey("sessions.id", ondelete="CASCADE"), index=True)
    participant_id: Mapped[str] = mapped_column(String(64), index=True)
    question_id: Mapped[str] = mapped_column(String(64))
    assistance_level: Mapped[int] = mapped_column(Integer, default=1)
    assistance_type: Mapped[str] = mapped_column(String(64))
    source: Mapped[str] = mapped_column(String(32), default="ai")  # ai | child_request | therapist_confirmed
    evidence_status: Mapped[str] = mapped_column(String(32), default="measured")
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class SessionEvent(Base):
    __tablename__ = "session_events"

    event_id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: new_id("evt"))
    session_id: Mapped[str] = mapped_column(ForeignKey("sessions.id", ondelete="CASCADE"), index=True)
    participant_id: Mapped[str] = mapped_column(String(64), index=True)
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)
    event_type: Mapped[str] = mapped_column(String(64), index=True)
    activity_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    question_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    source: Mapped[str] = mapped_column(String(32), default="system")  # system | child | therapist | ai
    evidence_status: Mapped[str] = mapped_column(String(32), default="measured")  # measured | estimated | therapist_confirmed | unknown
    event_metadata: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)


class BaselineRecord(Base):
    __tablename__ = "baseline_records"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: new_id("base"))
    child_id: Mapped[str] = mapped_column(ForeignKey("child_profiles.id", ondelete="CASCADE"), index=True)
    participant_id: Mapped[str] = mapped_column(String(64), index=True)
    objective_id: Mapped[str] = mapped_column(String(64), index=True)
    label: Mapped[str] = mapped_column(String(160), default="Traditional Therapist-Led Baseline")
    session_date: Mapped[str] = mapped_column(String(32))
    meaningful_participation_minutes: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    meaningful_participation_status: Mapped[str] = mapped_column(String(32), default="therapist_confirmed")
    independent_task_rate: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    activity_completion_rate: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    confirmed_human_prompts: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    automated_digital_prompts: Mapped[int] = mapped_column(Integer, default=0)
    prep_time_minutes: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    doc_time_minutes: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    condition_notes: Mapped[str] = mapped_column(Text, default="")
    is_simulated: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class LearningObservation(Base):
    __tablename__ = "learning_observations"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: new_id("obs"))
    session_id: Mapped[str] = mapped_column(ForeignKey("sessions.id", ondelete="CASCADE"), index=True)
    child_id: Mapped[str] = mapped_column(ForeignKey("child_profiles.id", ondelete="CASCADE"), index=True)
    participant_id: Mapped[str] = mapped_column(String(64), index=True)
    skill_id: Mapped[str] = mapped_column(String(64))
    observation_text: Mapped[str] = mapped_column(Text)
    evidence_summary: Mapped[str] = mapped_column(Text)
    supporting_question_ids: Mapped[List[str]] = mapped_column(JSON, default=list)
    evidence_limitation: Mapped[str] = mapped_column(Text)
    effective_strategy: Mapped[str] = mapped_column(Text, default="")
    area_for_practice: Mapped[str] = mapped_column(Text, default="")
    therapist_status: Mapped[str] = mapped_column(String(32), default="pending")  # pending | confirmed | edited | rejected
    therapist_edited_text: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class SessionReport(Base):
    __tablename__ = "session_reports"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: new_id("rep"))
    session_id: Mapped[str] = mapped_column(ForeignKey("sessions.id", ondelete="CASCADE"), unique=True, index=True)
    child_id: Mapped[str] = mapped_column(ForeignKey("child_profiles.id", ondelete="CASCADE"), index=True)
    participant_id: Mapped[str] = mapped_column(String(64), index=True)
    therapist_name: Mapped[str] = mapped_column(String(120), default="Dr. Ananya Rao")
    summary_metrics: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    observations: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list)
    recommendations: Mapped[List[str]] = mapped_column(JSON, default=list)
    therapist_comments: Mapped[str] = mapped_column(Text, default="")
    approval_status: Mapped[str] = mapped_column(String(32), default="draft")  # draft | approved
    approved_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class AccessibilitySettings(Base):
    __tablename__ = "accessibility_settings"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default="global")
    scope: Mapped[str] = mapped_column(String(32), default="global")
    child_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    high_contrast: Mapped[bool] = mapped_column(Boolean, default=False)
    large_targets: Mapped[bool] = mapped_column(Boolean, default=True)
    reduced_motion: Mapped[bool] = mapped_column(Boolean, default=False)
    sound_effects: Mapped[bool] = mapped_column(Boolean, default=True)
    voice_speed: Mapped[float] = mapped_column(Float, default=0.95)
    text_size: Mapped[str] = mapped_column(String(32), default="large")
    simple_language: Mapped[bool] = mapped_column(Boolean, default=True)
    processing_time_seconds: Mapped[int] = mapped_column(Integer, default=15)
    input_mode: Mapped[str] = mapped_column(String(32), default="multimodal")
    mascot_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    rewards_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    dark_mode: Mapped[bool] = mapped_column(Boolean, default=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class Reward(Base):
    __tablename__ = "rewards"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: new_id("rew"))
    child_id: Mapped[str] = mapped_column(ForeignKey("child_profiles.id", ondelete="CASCADE"), index=True)
    session_id: Mapped[str] = mapped_column(ForeignKey("sessions.id", ondelete="CASCADE"), index=True)
    reward_type: Mapped[str] = mapped_column(String(32), default="flower")  # flower | tree | butterfly | sticker
    asset_id: Mapped[str] = mapped_column(String(64), default="sunflower")
    message: Mapped[str] = mapped_column(String(200), default="Great effort trying this activity!")
    earned_for: Mapped[str] = mapped_column(String(64), default="participation")
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class AIConfiguration(Base):
    __tablename__ = "ai_configurations"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default="default")
    active_provider: Mapped[str] = mapped_column(String(32), default="gemini")  # grok | gemini | offline
    gemini_model: Mapped[str] = mapped_column(String(64), default="gemini-3-flash-preview")
    grok_model: Mapped[str] = mapped_column(String(64), default="grok-3-mini")
    ai_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    timeout_seconds: Mapped[float] = mapped_column(Float, default=12.0)
    max_retries: Mapped[int] = mapped_column(Integer, default=1)
    strict_objective_lock: Mapped[bool] = mapped_column(Boolean, default=True)
    default_thresholds: Mapped[Dict[str, Any]] = mapped_column(
        JSON,
        default=lambda: {
            "incorrect_to_simplify": 2,
            "correct_to_advance": 3,
            "inactivity_cue_seconds": 15,
            "struggle_to_offer_break": 3,
        },
    )
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)
