"""Unit tests for adaptive policy, safety validator, difficulty mapper, and baseline math."""

from app.adaptive_engine.difficulty_mapper import compute_mastery_score, update_skill_profile_from_attempt
from app.adaptive_engine.policy import select_offline_next_question
from app.ai.safety_validator import validate_ai_next_question
from app.models.entities import BaselineRecord, ChildProfile, QuestionAttempt, SessionPlan, TherapySession
from app.services.analytics_service import compute_baseline_comparison


def test_different_histories_produce_different_next_questions():
    child = ChildProfile(
        id="c1",
        participant_id="EA-T1",
        display_name="Test Child",
        interests=["animals"],
        favourite_animals=["puppy"],
        min_difficulty=1,
        max_difficulty=3,
        preferred_language="en",
    )
    plan = SessionPlan(
        id="p1",
        child_id="c1",
        title="Emotions",
        primary_objective_id="emotion_recognition",
        secondary_objective_ids=[],
        permitted_question_types=["emotion_explorer", "social_story"],
        starting_difficulty=1,
        max_difficulty=3,
    )
    sess = TherapySession(
        id="s1",
        child_id="c1",
        participant_id="EA-T1",
        active_objective_id="emotion_recognition",
        current_difficulty=1,
        current_assistance_level=0,
        teaching_language="en",
    )

    incorrect_history = [
        QuestionAttempt(
            session_id="s1",
            question_id="q_emo_happy_3choice",
            participant_id="EA-T1",
            objective_id="emotion_recognition",
            skill_id="emotion_identification",
            activity_type="emotion_explorer",
            presentation_format="visual_cards_3",
            question_text="Which face is happy?",
            difficulty_level=1,
            assistance_level=0,
            correctness="incorrect",
            response_time_ms=4200,
        )
    ]
    correct_history = [
        QuestionAttempt(
            session_id="s1",
            question_id="q_emo_happy_3choice",
            participant_id="EA-T1",
            objective_id="emotion_recognition",
            skill_id="emotion_identification",
            activity_type="emotion_explorer",
            presentation_format="visual_cards_3",
            question_text="Which face is happy?",
            difficulty_level=1,
            assistance_level=0,
            correctness="independent_correct",
            response_time_ms=2100,
        )
    ]

    q_after_wrong, state_wrong = select_offline_next_question(sess, plan, child, incorrect_history)
    q_after_right, state_right = select_offline_next_question(sess, plan, child, correct_history)

    assert q_after_wrong.questionId == "q_emo_smiling_2choice"
    assert len(q_after_wrong.answerOptions) == 2
    assert q_after_wrong.assistanceLevel >= 2
    assert q_after_right.questionId != q_after_wrong.questionId
    assert q_after_right.objectiveId == "emotion_recognition"
    assert state_wrong["strategy"] != state_right["strategy"]


def test_safety_validator_blocks_objective_drift_and_diagnostic_claims():
    bad_objective = {
        "questionId": "q_bad_1",
        "objectiveId": "basic_mathematics",
        "skillId": "problem_solving",
        "activityType": "object_recognition",
        "questionText": "Count the apples",
        "spokenInstruction": "Count the apples",
        "difficulty": 1,
        "answerOptions": [{"id": "3", "label": "3", "assetId": "buddy_happy"}],
        "correctAnswer": "3",
        "acceptableAnswers": ["3"],
        "illustrationAssetId": "buddy_happy",
        "assistanceLevel": 0,
        "adaptationStrategy": "test",
        "educationalRationale": "test rationale",
        "intendedSkillObservation": "test",
    }
    payload, err = validate_ai_next_question(
        bad_objective,
        approved_objectives=["emotion_recognition"],
        permitted_activities=["emotion_explorer", "object_recognition"],
        min_difficulty=1,
        max_difficulty=3,
    )
    assert payload is None
    assert "outside approved objectives" in (err or "")

    diagnostic_output = {
        **bad_objective,
        "objectiveId": "emotion_recognition",
        "activityType": "emotion_explorer",
        "educationalRationale": "The child likely has autism and low intelligence.",
    }
    payload2, err2 = validate_ai_next_question(
        diagnostic_output,
        approved_objectives=["emotion_recognition"],
        permitted_activities=["emotion_explorer"],
        min_difficulty=1,
        max_difficulty=3,
    )
    assert payload2 is None
    assert "diagnostic" in (err2 or "").lower()


def test_uncertain_not_counted_as_failure_and_baseline_zero_denominator():
    # Uncertain responses do NOT lower mastery score
    assert compute_mastery_score(2, 0, 0) == 1.0

    # Zero denominator returns N/A gracefully
    b = BaselineRecord(
        id="b_zero",
        child_id="c1",
        participant_id="EA-T1",
        objective_id="emotion_recognition",
        label="Zero Baseline",
        session_date="2026-12-01",
        meaningful_participation_minutes=0.0,
        confirmed_human_prompts=0,
    )
    sess = TherapySession(
        id="s_test",
        child_id="c1",
        participant_id="EA-T1",
        active_objective_id="emotion_recognition",
        duration_seconds=300,
        confirmed_human_prompts=1,
    )
    comp = compute_baseline_comparison(
        b,
        sess,
        {"rates": {"independent_pct": 80.0, "combined_success_pct": 90.0}, "automated_digital_prompts": 2},
    )
    assert comp["engagement_improvement_display"] == "N/A"
    assert comp["therapist_prompt_reduction_display"] == "N/A"
