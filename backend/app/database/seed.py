"""Deterministic seed data for demonstration, simulated histories, and approved templates."""

from datetime import datetime, timedelta, timezone
import hashlib
import secrets
from sqlalchemy.orm import Session

from app.config import get_settings
from app.models.entities import (
    AIConfiguration,
    AccessibilitySettings,
    Activity,
    AdaptationEvent,
    AssistanceEvent,
    BaselineRecord,
    ChildProfile,
    ConsentRecord,
    LearningObjective,
    LearningObservation,
    QuestionAttempt,
    ResponseRecord,
    Reward,
    SessionEvent,
    SessionPlan,
    SessionReport,
    SkillProfile,
    Therapist,
    TherapySession,
)


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120_000).hex()
    return f"pbkdf2_sha256${salt}${digest}"


LEARNING_OBJECTIVES_SEED = [
    {
        "id": "emotion_recognition",
        "code": "OBJ-EMO-01",
        "title": "Emotion Recognition",
        "domain": "Social-Emotional",
        "description": "Identify facial expressions (happiness, sadness, anger, fear, surprise) and recognise contextual emotion clues.",
        "target_skills": ["emotion_identification", "visual_recognition", "language_comprehension"],
        "default_activity_types": ["emotion_explorer", "social_story", "memory_match", "virtual_social_scenario"],
    },
    {
        "id": "social_understanding",
        "code": "OBJ-SOC-02",
        "title": "Social Understanding",
        "domain": "Social-Emotional",
        "description": "Practise supportive peer interactions, turn-taking, and helpful choices in familiar social environments.",
        "target_skills": ["social_understanding", "communication", "problem_solving"],
        "default_activity_types": ["social_story", "virtual_social_scenario", "therapist_real_world"],
    },
    {
        "id": "communication",
        "code": "OBJ-COM-03",
        "title": "Functional Communication",
        "domain": "Communication",
        "description": "Express everyday needs, preferences, yes/no choices, and requests for help or breaks.",
        "target_skills": ["communication", "instruction_following", "independent_task_performance"],
        "default_activity_types": ["picture_communication", "voice_conversation", "virtual_social_scenario"],
    },
    {
        "id": "attention_support",
        "code": "OBJ-ATT-04",
        "title": "Attention-Support Activities",
        "domain": "Cognitive Support",
        "description": "Build comfortable, low-stress sustained visual focus using calm matching and guided spotting tasks.",
        "target_skills": ["visual_recognition", "instruction_following", "independent_task_performance"],
        "default_activity_types": ["memory_match", "object_recognition", "drag_drop"],
    },
    {
        "id": "memory_practice",
        "code": "OBJ-MEM-05",
        "title": "Memory Practice",
        "domain": "Cognitive Support",
        "description": "Recall familiar animals, objects, and sequences across gradually adapted visual sets.",
        "target_skills": ["memory_task_performance", "visual_recognition"],
        "default_activity_types": ["memory_match", "object_recognition"],
    },
    {
        "id": "colour_recognition",
        "code": "OBJ-COL-06",
        "title": "Colour Recognition",
        "domain": "Foundational Concepts",
        "description": "Identify and sort primary and everyday colours using child-preferred themes such as cars and nature.",
        "target_skills": ["visual_recognition", "object_recognition", "language_comprehension"],
        "default_activity_types": ["drag_drop", "object_recognition", "therapist_real_world"],
    },
    {
        "id": "shape_recognition",
        "code": "OBJ-SHP-07",
        "title": "Shape Recognition",
        "domain": "Foundational Concepts",
        "description": "Recognise and match circles, squares, triangles, and stars across playful visual patterns.",
        "target_skills": ["visual_recognition", "problem_solving"],
        "default_activity_types": ["drag_drop", "memory_match", "object_recognition"],
    },
    {
        "id": "object_identification",
        "code": "OBJ-OBJ-08",
        "title": "Object Identification",
        "domain": "Language & Concepts",
        "description": "Identify familiar everyday items, animals, vehicles, and toys via visual and spoken cues.",
        "target_skills": ["object_recognition", "language_comprehension", "visual_recognition"],
        "default_activity_types": ["object_recognition", "voice_conversation", "therapist_real_world"],
    },
    {
        "id": "daily_routine_sequencing",
        "code": "OBJ-SEQ-09",
        "title": "Daily Routine Sequencing",
        "domain": "Life Skills",
        "description": "Arrange illustrated steps of familiar daily routines (brushing teeth, washing hands, packing a bag).",
        "target_skills": ["sequencing", "instruction_following", "independent_task_performance"],
        "default_activity_types": ["routine_sequencing", "social_story", "therapist_real_world"],
    },
    {
        "id": "language_comprehension",
        "code": "OBJ-LNG-10",
        "title": "Language Comprehension",
        "domain": "Communication",
        "description": "Understand short action words, descriptive clues, and single-step spoken or visual prompts.",
        "target_skills": ["language_comprehension", "instruction_following"],
        "default_activity_types": ["voice_conversation", "object_recognition", "social_story"],
    },
    {
        "id": "basic_mathematics",
        "code": "OBJ-MTH-11",
        "title": "Basic Mathematics",
        "domain": "Foundational Academics",
        "description": "Practise counting small familiar sets and simple quantity matching with visual counters.",
        "target_skills": ["problem_solving", "visual_recognition"],
        "default_activity_types": ["drag_drop", "object_recognition"],
    },
    {
        "id": "problem_solving",
        "code": "OBJ-PRB-12",
        "title": "Problem Solving",
        "domain": "Cognitive Support",
        "description": "Complete visual patterns, group matching items, and decide practical next steps.",
        "target_skills": ["problem_solving", "sequencing"],
        "default_activity_types": ["drag_drop", "social_story", "virtual_social_scenario"],
    },
    {
        "id": "everyday_life_skills",
        "code": "OBJ-LIF-13",
        "title": "Everyday Life Skills",
        "domain": "Life Skills",
        "description": "Practise safe, helpful habits at home, classroom, shop, and school bus.",
        "target_skills": ["social_understanding", "sequencing", "communication"],
        "default_activity_types": ["virtual_social_scenario", "routine_sequencing", "picture_communication"],
    },
]

ACTIVITIES_SEED = [
    {
        "id": "act_emotion_explorer",
        "activity_type": "emotion_explorer",
        "title": "Emotion Explorer",
        "domain": "Social-Emotional",
        "description": "Illustrated facial expressions and animal feelings with visual cues and supportive explanations.",
        "supported_objectives": ["emotion_recognition", "social_understanding"],
        "config_schema": {"choice_counts": [2, 3, 4], "supports_voice": True},
    },
    {
        "id": "act_social_story",
        "activity_type": "social_story",
        "title": "Interactive Social Stories",
        "domain": "Social-Emotional",
        "description": "Short illustrated everyday stories with branching character choices and gentle feedback.",
        "supported_objectives": ["emotion_recognition", "social_understanding", "everyday_life_skills", "language_comprehension"],
        "config_schema": {"supports_multiple_appropriate": True},
    },
    {
        "id": "act_memory_match",
        "activity_type": "memory_match",
        "title": "Memory Match",
        "domain": "Cognitive Support",
        "description": "Animated card-matching using animals, shapes, cars, or space themes with adaptive pair count.",
        "supported_objectives": ["memory_practice", "attention_support", "emotion_recognition", "shape_recognition"],
        "config_schema": {"pair_counts": [2, 3, 4]},
    },
    {
        "id": "act_drag_drop",
        "activity_type": "drag_drop",
        "title": "Drag-and-Drop Learning",
        "domain": "Foundational Concepts",
        "description": "Sort colours, match shapes, complete visual patterns with tap and keyboard accessibility.",
        "supported_objectives": ["colour_recognition", "shape_recognition", "basic_mathematics", "problem_solving", "attention_support"],
        "config_schema": {"keyboard_accessible": True, "tap_alternative": True},
    },
    {
        "id": "act_routine_sequencing",
        "activity_type": "routine_sequencing",
        "title": "Daily Routine Sequencing",
        "domain": "Life Skills",
        "description": "Order illustrated steps for brushing teeth, washing hands, packing a bag, and getting ready.",
        "supported_objectives": ["daily_routine_sequencing", "everyday_life_skills", "problem_solving"],
        "config_schema": {"step_counts": [3, 4]},
    },
    {
        "id": "act_voice_conversation",
        "activity_type": "voice_conversation",
        "title": "Voice Conversation with Buddy",
        "domain": "Communication",
        "description": "Spoken conversational prompts with optional mic recognition and visual touch fallback.",
        "supported_objectives": ["communication", "language_comprehension", "object_identification", "emotion_recognition"],
        "config_schema": {"treats_unclear_as_uncertain": True},
    },
    {
        "id": "act_object_recognition",
        "activity_type": "object_recognition",
        "title": "Object Recognition",
        "domain": "Language & Concepts",
        "description": "Identify familiar cars, animals, planets, and household objects personalised to interests.",
        "supported_objectives": ["object_identification", "colour_recognition", "shape_recognition", "basic_mathematics", "language_comprehension"],
        "config_schema": {"theme_aware": True},
    },
    {
        "id": "act_picture_communication",
        "activity_type": "picture_communication",
        "title": "Picture Communication Board",
        "domain": "Communication",
        "description": "AAC-style symbol communication board for core needs (Water, Food, Help, Break, Yes, No, Stop).",
        "supported_objectives": ["communication", "everyday_life_skills"],
        "config_schema": {"speaks_aloud": True},
    },
    {
        "id": "act_virtual_social_scenario",
        "activity_type": "virtual_social_scenario",
        "title": "Virtual Social Scenarios",
        "domain": "Social-Emotional",
        "description": "Interactive illustrated scenes (Classroom, Playground, Home, Shop, School Bus).",
        "supported_objectives": ["social_understanding", "emotion_recognition", "everyday_life_skills", "communication"],
        "config_schema": {"scenes": ["classroom", "playground", "home", "shop", "school_bus"]},
    },
    {
        "id": "act_therapist_real_world",
        "activity_type": "therapist_real_world",
        "title": "Therapist-Led Real-World Activity",
        "domain": "Real-World Practice",
        "description": "Guided physical-world task where therapist observes; records unknown unless confirmed.",
        "supported_objectives": ["colour_recognition", "communication", "social_understanding", "daily_routine_sequencing", "object_identification"],
        "config_schema": {"no_continuous_screen_required": True},
    },
]


def seed_database(db: Session, force_demo_reset: bool = False) -> None:
    """Populate initial required configuration, demo therapist, and simulated demo records."""
    settings = get_settings()

    if force_demo_reset:
        # Clean transactional demo data while preserving reference catalog
        for model in [
            Reward,
            SessionReport,
            LearningObservation,
            SessionEvent,
            AssistanceEvent,
            AdaptationEvent,
            ResponseRecord,
            QuestionAttempt,
            SkillProfile,
            BaselineRecord,
            TherapySession,
            SessionPlan,
            ConsentRecord,
            ChildProfile,
        ]:
            db.query(model).delete()
        db.commit()

    # 1. Global AI Configuration
    ai_cfg = db.get(AIConfiguration, "default")
    if not ai_cfg:
        ai_cfg = AIConfiguration(
            id="default",
            active_provider=settings.ai_provider if settings.ai_provider in {"grok", "gemini", "offline"} else "offline",
            gemini_model=settings.gemini_model,
            grok_model=settings.grok_model,
            ai_enabled=settings.ai_enabled,
            timeout_seconds=settings.ai_timeout_seconds,
            max_retries=settings.ai_max_retries,
            strict_objective_lock=True,
        )
        db.add(ai_cfg)

    # 2. Global Accessibility Settings
    acc = db.get(AccessibilitySettings, "global")
    if not acc:
        db.add(AccessibilitySettings(id="global", scope="global"))

    # 3. Demo Therapist
    demo_th = db.query(Therapist).filter(Therapist.email == "demo@engageable.ai").first()
    if not demo_th:
        demo_th = Therapist(
            id="th_demo",
            email="demo@engageable.ai",
            name="Dr. Ananya Rao",
            password_hash=hash_password("demo1234"),
            role="Senior Behavioral Therapist",
            clinic_name="CUREX Inclusive Learning Center",
            is_demo=True,
        )
        db.add(demo_th)

    # 4. Learning Objectives & Activities
    for obj_data in LEARNING_OBJECTIVES_SEED:
        if not db.get(LearningObjective, obj_data["id"]):
            db.add(LearningObjective(**obj_data))

    for act_data in ACTIVITIES_SEED:
        if not db.get(Activity, act_data["id"]):
            db.add(Activity(**act_data))

    db.commit()

    # 5. Simulated Child Profiles (at least 3 fictional profiles)
    existing_children = db.query(ChildProfile).count()
    if existing_children == 0:
        now = datetime.now(timezone.utc)
        children_seed = [
            ChildProfile(
                id="ch_aarav",
                participant_id="EA-101",
                display_name="Aarav (Simulated)",
                age_range="6-8 years",
                preferred_language="en",
                communication_method="touch_and_voice",
                interests=["animals", "toys", "cartoon_characters"],
                favourite_animals=["puppy", "elephant", "panda"],
                favourite_colours=["blue", "yellow"],
                favourite_objects=["plush bear", "building blocks"],
                favourite_activities=["storytelling", "picture matching"],
                reading_preferences={"font_size": "large", "short_sentences": True},
                audio_preferences={"voice_enabled": True, "speech_rate": 0.9, "gentle_chimes": True},
                sensory_preferences={"low_visual_clutter": True, "soft_colours": True, "reduced_motion": False},
                accessibility_requirements={"large_targets": True, "processing_time_seconds": 15},
                learning_objectives=["emotion_recognition", "social_understanding"],
                min_difficulty=1,
                max_difficulty=3,
                guardian_consent_status="verified",
                therapist_notes="Simulated demo profile. Responds enthusiastically to puppy and animal stories; prefers two to three clear picture choices.",
                is_simulated=True,
            ),
            ChildProfile(
                id="ch_meera",
                participant_id="EA-102",
                display_name="Meera (Simulated)",
                age_range="8-10 years",
                preferred_language="kn",
                communication_method="picture_board_and_touch",
                interests=["cars", "trains", "music"],
                favourite_animals=["rabbit", "dolphin"],
                favourite_colours=["teal", "lavender"],
                favourite_objects=["toy train", "xylophone"],
                favourite_activities=["sequencing", "sorting"],
                reading_preferences={"font_size": "xl", "short_sentences": True},
                audio_preferences={"voice_enabled": True, "speech_rate": 0.85, "gentle_chimes": False},
                sensory_preferences={"low_visual_clutter": True, "soft_colours": True, "reduced_motion": True},
                accessibility_requirements={"large_targets": True, "high_contrast": False, "processing_time_seconds": 20},
                learning_objectives=["daily_routine_sequencing", "communication", "colour_recognition"],
                min_difficulty=1,
                max_difficulty=4,
                guardian_consent_status="verified",
                therapist_notes="Simulated demo profile. Prefers Kannada or bilingual visual instructions with calm reduced-motion cards.",
                is_simulated=True,
            ),
            ChildProfile(
                id="ch_kabir",
                participant_id="EA-103",
                display_name="Kabir (Simulated)",
                age_range="5-7 years",
                preferred_language="hi",
                communication_method="touch_and_gestures",
                interests=["space", "animals", "sports"],
                favourite_animals=["lion", "astronaut_cat"],
                favourite_colours=["orange", "blue"],
                favourite_objects=["rocket toy", "football"],
                favourite_activities=["memory_match", "drag_drop"],
                reading_preferences={"font_size": "large", "short_sentences": True},
                audio_preferences={"voice_enabled": True, "speech_rate": 0.95, "gentle_chimes": True},
                sensory_preferences={"low_visual_clutter": False, "soft_colours": True, "reduced_motion": False},
                accessibility_requirements={"large_targets": True, "processing_time_seconds": 15},
                learning_objectives=["memory_practice", "shape_recognition", "object_identification"],
                min_difficulty=1,
                max_difficulty=4,
                guardian_consent_status="verified",
                therapist_notes="Simulated demo profile. Motivated by space rockets and stars; benefits from visual pattern games.",
                is_simulated=True,
            ),
        ]
        for child in children_seed:
            db.add(child)
            db.add(
                ConsentRecord(
                    child_id=child.id,
                    participant_id=child.participant_id,
                    guardian_consent_granted=True,
                    child_assent_status="assented",
                    camera_gesture_permitted=False,
                    mic_speech_permitted=True,
                    recorded_by="Dr. Ananya Rao",
                    notes="Simulated demonstration consent record (fictional participant).",
                )
            )
        db.commit()

        # 6. Pre-approved Session Plans
        plans_seed = [
            SessionPlan(
                id="plan_demo_emotions",
                child_id="ch_aarav",
                therapist_id="th_demo",
                title="Understanding Emotions (Demo Plan)",
                natural_language_goal="Help Aarav recognise happiness and sadness using illustrated faces, animal-themed examples, and a simple social story about sharing a favourite toy.",
                primary_objective_id="emotion_recognition",
                secondary_objective_ids=["social_understanding"],
                duration_minutes=12,
                num_activities=5,
                starting_difficulty=1,
                max_difficulty=3,
                teaching_language="en",
                communication_methods=["touch", "visual_cards", "voice"],
                permitted_question_types=["emotion_explorer", "social_story", "memory_match", "virtual_social_scenario"],
                permitted_assistance_methods=["visual_cue", "reduced_choices", "simplified_audio", "demonstration"],
                child_interests=["animals", "toys"],
                processing_time_seconds=15,
                break_interval_questions=5,
                planned_steps=[
                    {"step": 1, "activity_type": "emotion_explorer", "focus": "Identify happy expression with visual face cards", "difficulty": 1},
                    {"step": 2, "activity_type": "emotion_explorer", "focus": "Adaptive follow-up using smiling clue or animal theme", "difficulty": 1},
                    {"step": 3, "activity_type": "social_story", "focus": "Character receives favourite toy story", "difficulty": 2},
                    {"step": 4, "activity_type": "memory_match", "focus": "Match friendly animal emotion cards", "difficulty": 2},
                    {"step": 5, "activity_type": "virtual_social_scenario", "focus": "Recognise feelings in classroom scene", "difficulty": 2},
                ],
                status="approved",
                ai_generation_source="offline_adaptive",
                is_template=True,
            ),
            SessionPlan(
                id="plan_meera_routine",
                child_id="ch_meera",
                therapist_id="th_demo",
                title="Morning Routine & Communication",
                natural_language_goal="Practise sequencing morning brushing and handwashing steps and using picture communication cards.",
                primary_objective_id="daily_routine_sequencing",
                secondary_objective_ids=["communication"],
                duration_minutes=15,
                num_activities=4,
                starting_difficulty=1,
                max_difficulty=3,
                teaching_language="kn",
                communication_methods=["touch", "picture_board", "visual_cards"],
                permitted_question_types=["routine_sequencing", "picture_communication", "drag_drop"],
                permitted_assistance_methods=["visual_cue", "reduced_choices", "demonstration"],
                child_interests=["cars", "trains"],
                processing_time_seconds=20,
                break_interval_questions=4,
                planned_steps=[
                    {"step": 1, "activity_type": "routine_sequencing", "focus": "Brushing teeth 3-step order", "difficulty": 1},
                    {"step": 2, "activity_type": "picture_communication", "focus": "Requesting help and water", "difficulty": 1},
                    {"step": 3, "activity_type": "drag_drop", "focus": "Sort train & car colours", "difficulty": 2},
                    {"step": 4, "activity_type": "routine_sequencing", "focus": "Washing hands steps", "difficulty": 2},
                ],
                status="approved",
                ai_generation_source="offline_adaptive",
                is_template=True,
            ),
            SessionPlan(
                id="plan_kabir_space",
                child_id="ch_kabir",
                therapist_id="th_demo",
                title="Space Explorer Shapes & Memory",
                natural_language_goal="Practise shape recognition and visual memory using rocket, star, and planet themes.",
                primary_objective_id="shape_recognition",
                secondary_objective_ids=["memory_practice", "object_identification"],
                duration_minutes=15,
                num_activities=4,
                starting_difficulty=1,
                max_difficulty=3,
                teaching_language="hi",
                communication_methods=["touch", "visual_cards", "gesture"],
                permitted_question_types=["drag_drop", "memory_match", "object_recognition"],
                permitted_assistance_methods=["visual_cue", "reduced_choices"],
                child_interests=["space", "animals"],
                processing_time_seconds=15,
                break_interval_questions=4,
                planned_steps=[
                    {"step": 1, "activity_type": "object_recognition", "focus": "Identify star and planet objects", "difficulty": 1},
                    {"step": 2, "activity_type": "drag_drop", "focus": "Match space shapes", "difficulty": 2},
                    {"step": 3, "activity_type": "memory_match", "focus": "Space memory pairs", "difficulty": 2},
                    {"step": 4, "activity_type": "therapist_real_world", "focus": "Find round object nearby", "difficulty": 2},
                ],
                status="approved",
                ai_generation_source="offline_adaptive",
                is_template=True,
            ),
        ]
        for plan in plans_seed:
            db.add(plan)
        db.commit()

        # 7. Simulated Historical Session for Aarav (so dashboards & analytics have real event-backed simulated history!)
        s_start = now - timedelta(days=2, hours=3)
        sim_session = TherapySession(
            id="sess_sim_aarav_01",
            session_plan_id="plan_demo_emotions",
            child_id="ch_aarav",
            participant_id="EA-101",
            therapist_id="th_demo",
            mode="simulated_replay",
            status="completed",
            active_objective_id="emotion_recognition",
            current_question_index=5,
            current_difficulty=2,
            current_assistance_level=1,
            audio_enabled=True,
            mascot_enabled=True,
            rewards_enabled=True,
            teaching_language="en",
            break_count=1,
            confirmed_human_prompts=2,
            stop_reason="completed_normally",
            is_simulated=True,
            started_at=s_start,
            ended_at=s_start + timedelta(minutes=11, seconds=20),
            duration_seconds=680,
        )
        db.add(sim_session)
        db.commit()

        sim_attempts = [
            {
                "id": "att_sim_1",
                "question_id": "q_emo_happy_3choice",
                "skill_id": "emotion_identification",
                "activity_type": "emotion_explorer",
                "presentation_format": "visual_cards_3",
                "question_text": "Which face is happy?",
                "difficulty_level": 1,
                "assistance_level": 0,
                "response_value": "sad",
                "response_method": "touch",
                "response_time_ms": 5400,
                "correctness": "incorrect",
                "hint_used": False,
                "ai_adaptation_strategy": "baseline_start",
                "ai_rationale": "Initial visual emotion identification check with 3 choices.",
                "offset_sec": 40,
            },
            {
                "id": "att_sim_2",
                "question_id": "q_emo_smiling_2choice",
                "skill_id": "emotion_identification",
                "activity_type": "emotion_explorer",
                "presentation_format": "simplified_cue_2",
                "question_text": "Can you find the smiling face?",
                "difficulty_level": 1,
                "assistance_level": 2,
                "response_value": "happy",
                "response_method": "touch",
                "response_time_ms": 3100,
                "correctness": "assisted_correct",
                "hint_used": True,
                "ai_adaptation_strategy": "simplify_language_and_reduce_choices",
                "ai_rationale": "Tested whether word 'happy' or 3-choice clutter caused difficulty by using 'smiling' and 2 choices.",
                "offset_sec": 130,
            },
            {
                "id": "att_sim_3",
                "question_id": "q_emo_puppy_happy",
                "skill_id": "emotion_identification",
                "activity_type": "emotion_explorer",
                "presentation_format": "animal_themed_visual",
                "question_text": "The puppy got a sunny ball! Which puppy looks happy?",
                "difficulty_level": 1,
                "assistance_level": 1,
                "response_value": "happy_puppy",
                "response_method": "touch",
                "response_time_ms": 2600,
                "correctness": "independent_correct",
                "hint_used": False,
                "ai_adaptation_strategy": "interest_personalisation_animals",
                "ai_rationale": "Used child's interest (animals/puppy) to confirm happiness recognition independently.",
                "offset_sec": 240,
            },
            {
                "id": "att_sim_4",
                "question_id": "q_story_toy_gift",
                "skill_id": "social_understanding",
                "activity_type": "social_story",
                "presentation_format": "illustrated_story",
                "question_text": "Milo the bear receives his favourite toy drum. How might Milo feel?",
                "difficulty_level": 2,
                "assistance_level": 1,
                "response_value": "happy",
                "response_method": "picture_selection",
                "response_time_ms": 3900,
                "correctness": "independent_correct",
                "hint_used": False,
                "ai_adaptation_strategy": "fade_assistance_and_contextualise",
                "ai_rationale": "Introduced a short social story contextualising happiness with gentle visual framing.",
                "offset_sec": 390,
            },
            {
                "id": "att_sim_5",
                "question_id": "q_emo_sad_puppy",
                "skill_id": "emotion_identification",
                "activity_type": "emotion_explorer",
                "presentation_format": "animal_themed_visual",
                "question_text": "Oh no, the puppy's ice cream fell. Which face shows sad?",
                "difficulty_level": 2,
                "assistance_level": 0,
                "response_value": "sad_puppy",
                "response_method": "touch",
                "response_time_ms": 2950,
                "correctness": "independent_correct",
                "hint_used": False,
                "ai_adaptation_strategy": "fade_to_independent",
                "ai_rationale": "Removed visual prompt cues after two consecutive successes to verify independent recognition.",
                "offset_sec": 550,
            },
        ]

        for idx, item in enumerate(sim_attempts):
            ts = s_start + timedelta(seconds=item["offset_sec"])
            db.add(
                QuestionAttempt(
                    id=item["id"],
                    session_id=sim_session.id,
                    question_id=item["question_id"],
                    participant_id="EA-101",
                    objective_id="emotion_recognition",
                    skill_id=item["skill_id"],
                    activity_type=item["activity_type"],
                    presentation_format=item["presentation_format"],
                    question_text=item["question_text"],
                    difficulty_level=item["difficulty_level"],
                    assistance_level=item["assistance_level"],
                    response_value=item["response_value"],
                    response_method=item["response_method"],
                    response_time_ms=item["response_time_ms"],
                    correctness=item["correctness"],
                    hint_used=item["hint_used"],
                    ai_adaptation_strategy=item["ai_adaptation_strategy"],
                    ai_rationale=item["ai_rationale"],
                    generation_source="simulated_replay",
                    presented_at=ts - timedelta(seconds=5),
                    responded_at=ts,
                )
            )
            db.add(
                ResponseRecord(
                    attempt_id=item["id"],
                    session_id=sim_session.id,
                    question_id=item["question_id"],
                    participant_id="EA-101",
                    raw_input=item["response_value"],
                    input_method=item["response_method"],
                    outcome_category=item["correctness"],
                    response_time_ms=item["response_time_ms"],
                    evidence_status="measured",
                    created_at=ts,
                )
            )
            db.add(
                SessionEvent(
                    session_id=sim_session.id,
                    participant_id="EA-101",
                    timestamp=ts,
                    event_type="question_response",
                    activity_id=item["activity_type"],
                    question_id=item["question_id"],
                    source="child",
                    evidence_status="measured",
                    event_metadata={
                        "correctness": item["correctness"],
                        "response_time_ms": item["response_time_ms"],
                        "assistance_level": item["assistance_level"],
                        "is_simulated": True,
                    },
                )
            )
            if idx == 1:
                db.add(
                    AdaptationEvent(
                        session_id=sim_session.id,
                        participant_id="EA-101",
                        question_id=item["question_id"],
                        trigger_reason="incorrect_emotion_word_match",
                        previous_strategy="standard_3choice",
                        new_strategy="simplify_language_and_reduce_choices",
                        previous_difficulty=1,
                        new_difficulty=1,
                        previous_assistance=0,
                        new_assistance=2,
                        hypothesis_tested="word_comprehension_or_choice_overload",
                        educational_rationale=item["ai_rationale"],
                        generation_source="simulated_replay",
                        timestamp=ts - timedelta(seconds=6),
                    )
                )
                db.add(
                    AssistanceEvent(
                        session_id=sim_session.id,
                        participant_id="EA-101",
                        question_id=item["question_id"],
                        assistance_level=2,
                        assistance_type="reduced_choices",
                        source="ai",
                        timestamp=ts - timedelta(seconds=5),
                    )
                )

        db.add(
            SessionEvent(
                session_id=sim_session.id,
                participant_id="EA-101",
                timestamp=s_start + timedelta(seconds=320),
                event_type="break_requested",
                source="child",
                evidence_status="measured",
                event_metadata={"duration_seconds": 35, "is_simulated": True},
            )
        )
        db.add(
            Reward(
                child_id="ch_aarav",
                session_id=sim_session.id,
                reward_type="flower",
                asset_id="sunflower",
                message="You tried every emotion card calmly!",
                earned_for="participation",
                timestamp=s_start + timedelta(minutes=11),
            )
        )
        db.add(
            Reward(
                child_id="ch_aarav",
                session_id=sim_session.id,
                reward_type="butterfly",
                asset_id="blue_butterfly",
                message="Great noticing how Milo feels!",
                earned_for="completion",
                timestamp=s_start + timedelta(minutes=11, seconds=10),
            )
        )

        # Simulated SkillProfile for Aarav
        db.add(
            SkillProfile(
                child_id="ch_aarav",
                participant_id="EA-101",
                objective_id="emotion_recognition",
                skill_id="emotion_identification",
                total_attempts=4,
                independent_correct=2,
                assisted_correct=1,
                incorrect_responses=1,
                uncertain_responses=0,
                skipped_responses=0,
                assistance_level=0,
                difficulty_level=2,
                avg_response_latency_ms=3512.5,
                recent_performance_history=[
                    {"question_id": "q_emo_happy_3choice", "outcome": "incorrect", "format": "visual_cards_3"},
                    {"question_id": "q_emo_smiling_2choice", "outcome": "assisted_correct", "format": "simplified_cue_2"},
                    {"question_id": "q_emo_puppy_happy", "outcome": "independent_correct", "format": "animal_themed_visual"},
                    {"question_id": "q_emo_sad_puppy", "outcome": "independent_correct", "format": "animal_themed_visual"},
                ],
                estimated_mastery=0.69,
                evidence_count=4,
                evidence_sufficiency="emerging",
                possible_learning_barriers=["Initial difficulty with 3-choice abstract emotion label 'happy'"],
                effective_teaching_strategies=["Simplified descriptive cue ('smiling face')", "Animal-themed illustrated cards"],
                format_performance={
                    "visual_cards_3": {"correct": 0, "total": 1},
                    "simplified_cue_2": {"correct": 1, "total": 1},
                    "animal_themed_visual": {"correct": 2, "total": 2},
                },
            )
        )
        db.add(
            SkillProfile(
                child_id="ch_aarav",
                participant_id="EA-101",
                objective_id="emotion_recognition",
                skill_id="social_understanding",
                total_attempts=1,
                independent_correct=1,
                assisted_correct=0,
                incorrect_responses=0,
                uncertain_responses=0,
                skipped_responses=0,
                assistance_level=1,
                difficulty_level=2,
                avg_response_latency_ms=3900.0,
                recent_performance_history=[
                    {"question_id": "q_story_toy_gift", "outcome": "independent_correct", "format": "illustrated_story"}
                ],
                estimated_mastery=0.85,
                evidence_count=1,
                evidence_sufficiency="insufficient",
                possible_learning_barriers=[],
                effective_teaching_strategies=["Illustrated short social stories"],
                format_performance={"illustrated_story": {"correct": 1, "total": 1}},
            )
        )

        # Simulated Learning Observations & Report
        db.add(
            LearningObservation(
                session_id=sim_session.id,
                child_id="ch_aarav",
                participant_id="EA-101",
                skill_id="emotion_identification",
                observation_text="In this simulated session, Aarav initially selected an incorrect expression with 3 choices for 'happy', then succeeded immediately when presented with 'smiling face' (2 choices) and animal-themed illustrations (2/2 independent).",
                evidence_summary="3/4 correct overall (2/4 independent, 1/4 assisted) across 4 emotion identification tasks.",
                supporting_question_ids=["q_emo_happy_3choice", "q_emo_smiling_2choice", "q_emo_puppy_happy", "q_emo_sad_puppy"],
                evidence_limitation="Simulated demonstration record based on 1 session (4 tasks). Does not establish clinical cause.",
                effective_strategy="Reduced choice count (2 choices) and animal-themed visual illustrations.",
                area_for_practice="Transferring emotion recognition across 3+ abstract facial expression choices.",
                therapist_status="confirmed",
            )
        )

        db.add(
            SessionReport(
                id="rep_sim_01",
                session_id=sim_session.id,
                child_id="ch_aarav",
                participant_id="EA-101",
                therapist_name="Dr. Ananya Rao",
                summary_metrics={
                    "objective_id": "emotion_recognition",
                    "questions_attempted": 5,
                    "independent_correct": 3,
                    "assisted_correct": 1,
                    "incorrect": 1,
                    "uncertain": 0,
                    "skipped": 0,
                    "duration_seconds": 680,
                    "break_requests": 1,
                    "confirmed_human_prompts": 2,
                    "automated_digital_prompts": 1,
                    "is_simulated": True,
                },
                observations=[
                    {
                        "skill_id": "emotion_identification",
                        "observation": "Animal-themed illustrations and simplified cues improved task success (2/2 independent after adaptation).",
                        "evidence_limitation": "Simulated 1-session sample (5 tasks); non-diagnostic.",
                        "status": "confirmed",
                    }
                ],
                recommendations=[
                    "Continue introducing emotion cards using familiar animal characters before transitioning to 3-choice human expression cards.",
                    "Maintain Level 1 gentle visual framing during new social story transitions.",
                ],
                therapist_comments="Simulated baseline demo report showing automatic adaptation and evidence-based tracking.",
                approval_status="approved",
                approved_at=s_start + timedelta(minutes=18),
            )
        )

        # Simulated Baseline Record (Traditional vs Adaptive comparison)
        db.add(
            BaselineRecord(
                id="base_sim_aarav_01",
                child_id="ch_aarav",
                participant_id="EA-101",
                objective_id="emotion_recognition",
                label="Traditional Flashcard Session (Simulated Baseline)",
                session_date=(now - timedelta(days=7)).strftime("%Y-%m-%d"),
                meaningful_participation_minutes=6.5,
                meaningful_participation_status="therapist_confirmed",
                independent_task_rate=40.0,
                activity_completion_rate=60.0,
                confirmed_human_prompts=9,
                automated_digital_prompts=0,
                prep_time_minutes=20.0,
                doc_time_minutes=15.0,
                condition_notes="Simulated traditional therapist-led 15-min flashcard session with same learning objective.",
                is_simulated=True,
            )
        )
        db.commit()
