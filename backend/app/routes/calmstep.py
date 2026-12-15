"""CalmStep Grok AI (with Gemini/local fallback) routes for 3D Activity Twists and Post-Session Summaries."""

from typing import Any, Dict, List
from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.ai.gemini_client import call_gemini_json
from app.ai.grok_client import call_grok_json
from app.config import get_settings

router = APIRouter(prefix="/api/calmstep", tags=["calmstep"])


class TwistRequest(BaseModel):
    category: str = "Emotions"
    adaptation_mode: str = "standard"
    recent_titles: List[str] = Field(default_factory=list)
    interest_score: float = 80.0


class SummaryRequest(BaseModel):
    sustained_engagement_sec: int = 0
    baseline_sustained_sec: int = 195
    independent_count: int = 0
    cue_count: int = 0
    prompt_count: int = 0
    baseline_prompts: int = 11
    reset_recoveries: int = 0
    avg_interest_score: float = 80.0


FALLBACK_TWISTS: Dict[str, Dict[str, Any]] = {
    "Emotions": {
        "id": "twist_emo_rainbow_hat",
        "number": 25,
        "category": "Emotions",
        "title": "Rainbow Hat Mood Boost (AI Twist)",
        "promptText": "Pip put on a sunny rainbow hat! Which feeling fits Pip's cheerful bounce?",
        "sceneType": "monster_face",
        "options": [
          {"id": "joyful", "label": "Joyful & Bright", "isTarget": True, "reactionNote": "Pip spins in a gentle rainbow circle!"},
          {"id": "grumpy", "label": "Grumpy", "isTarget": False, "reactionNote": "Look at Pip's big upward smile!"},
          {"id": "tired", "label": "Sleepy", "isTarget": False, "reactionNote": "Pip is wide awake and bouncing happily!"},
        ],
        "simplifiedOptions": [
          {"id": "joyful", "label": "Joyful & Bright", "isTarget": True, "reactionNote": "Pip spins in a gentle rainbow circle!"},
          {"id": "grumpy", "label": "Grumpy", "isTarget": False, "reactionNote": "Tap Joyful & Bright to see Pip's rainbow spin!"},
        ],
        "cueHint": "Notice Pip's big curved smile under the shiny hat.",
        "reactionAnimation": "wiggle_bounce",
        "roomBridgeTip": "Pretend to place an imaginary rainbow hat on your heads together and smile.",
    },
    "Communication": {
        "id": "twist_com_magic_doorbell",
        "number": 26,
        "category": "Communication",
        "title": "Magic Bell Polite Request (AI Twist)",
        "promptText": "You want another turn ringing the glowing 3D bell! What polite phrase works?",
        "sceneType": "magic_bubble",
        "options": [
          {"id": "more_please", "label": "More, Please!", "isTarget": True, "reactionNote": "Ding-dong! A golden star chime floats upward!"},
          {"id": "grab_bell", "label": "Grab Fast", "isTarget": False, "reactionNote": "Asking 'More, Please!' rings the magic bell cleanly!"},
          {"id": "walk_away", "label": "Leave Room", "isTarget": False, "reactionNote": "Tap 'More, Please!' for another gentle chime!"},
        ],
        "simplifiedOptions": [
          {"id": "more_please", "label": "More, Please!", "isTarget": True, "reactionNote": "Ding-dong! A golden star chime floats upward!"},
          {"id": "grab_bell", "label": "Grab Fast", "isTarget": False, "reactionNote": "'More, Please!' rings the glowing bell!"},
        ],
        "cueHint": "Use 'More, Please!' to ask politely for another turn.",
        "reactionAnimation": "bubble_inflate",
        "roomBridgeTip": "Tap a cup or chime once each time the child says or signs 'more'.",
    },
    "Social Situations": {
        "id": "twist_soc_bridge_wave",
        "number": 27,
        "category": "Social Situations",
        "title": "Bridge Crossing Turn-Taking (AI Twist)",
        "promptText": "Two friends meet on a narrow 3D bridge! What helps both cross safely?",
        "sceneType": "beat_ball",
        "options": [
          {"id": "take_turns_wave", "label": "Wave & Take Turns", "isTarget": True, "reactionNote": "Both buddies smile, wave, and cross one by one!"},
          {"id": "push_past", "label": "Push Ahead", "isTarget": False, "reactionNote": "Pushing blocks the path — taking turns keeps everyone safe!"},
          {"id": "sit_middle", "label": "Sit in Middle", "isTarget": False, "reactionNote": "Waving and taking turns lets everyone cross!"},
        ],
        "simplifiedOptions": [
          {"id": "take_turns_wave", "label": "Wave & Take Turns", "isTarget": True, "reactionNote": "Both buddies smile, wave, and cross one by one!"},
          {"id": "push_past", "label": "Push Ahead", "isTarget": False, "reactionNote": "Wave & Take Turns helps both friends cross calmly!"},
        ],
        "cueHint": "Waving kindly and going one at a time keeps the bridge safe.",
        "reactionAnimation": "ball_roll",
        "roomBridgeTip": "Walk two fingers across the desk one at a time while waving 'your turn!'.",
    },
}


@router.post("/twist")
async def generate_activity_twist(req: TwistRequest):
    settings = get_settings()
    prompt = (
        f"Create ONE joyful, calm 3D behavioral-therapy activity JSON for category '{req.category}' "
        f"adapted for mode '{req.adaptation_mode}' (avoid repeating {req.recent_titles}). "
        "Never include medical diagnoses. Use short kid-friendly sentences. "
        "Return JSON with exact keys: id, number (25), category, title, promptText, "
        "sceneType (one of: monster_face, weather_cloud, wobble_tower, surprise_box, magic_bubble, secret_door, traffic_light, beat_ball), "
        "options (array of 3 objects {id, label, isTarget, reactionNote}), "
        "simplifiedOptions (array of 2 objects {id, label, isTarget, reactionNote}), "
        "cueHint, reactionAnimation, roomBridgeTip."
    )

    if settings.grok_api_key:
        try:
            raw = await call_grok_json(prompt, timeout_seconds=10.0)
            if isinstance(raw.get("options"), list) and len(raw["options"]) == 3 and isinstance(raw.get("simplifiedOptions"), list):
                return {"activity": raw, "source": "grok_ai"}
        except Exception:
            pass

    if settings.gemini_api_key:
        try:
            raw = await call_gemini_json(prompt, timeout_seconds=10.0)
            if isinstance(raw.get("options"), list) and len(raw["options"]) == 3 and isinstance(raw.get("simplifiedOptions"), list):
                return {"activity": raw, "source": "gemini_ai"}
        except Exception:
            pass

    fallback = FALLBACK_TWISTS.get(req.category, FALLBACK_TWISTS["Emotions"])
    return {"activity": fallback, "source": "offline_deterministic_fallback"}


@router.post("/summary")
async def generate_therapist_summary(req: SummaryRequest):
    settings = get_settings()
    eng_gain = (
        round(((req.sustained_engagement_sec - req.baseline_sustained_sec) / req.baseline_sustained_sec) * 100, 1)
        if req.baseline_sustained_sec > 0
        else 0.0
    )
    prompt_red = (
        round(((req.baseline_prompts - req.prompt_count) / req.baseline_prompts) * 100, 1)
        if req.baseline_prompts > 0
        else 0.0
    )

    prompt = (
        "Write a concise, non-diagnostic 3-sentence post-session behavioral therapy summary in JSON {\"summary\":\"...\"} "
        f"comparing sustained engagement {req.sustained_engagement_sec}s vs baseline {req.baseline_sustained_sec}s ({eng_gain:+.1f}%), "
        f"counts Independent={req.independent_count}, WithCue={req.cue_count}, WithPrompt={req.prompt_count} vs baseline prompts={req.baseline_prompts} ({prompt_red:+.1f}% reduction), "
        f"Calm Reset recoveries={req.reset_recoveries}, average interest score={req.avg_interest_score}%."
    )

    if settings.grok_api_key:
        try:
            raw = await call_grok_json(prompt, timeout_seconds=10.0)
            if raw.get("summary"):
                return {"summary": raw["summary"], "source": "grok_ai"}
        except Exception:
            pass

    if settings.gemini_api_key:
        try:
            raw = await call_gemini_json(prompt, timeout_seconds=10.0)
            if raw.get("summary"):
                return {"summary": raw["summary"], "source": "gemini_ai"}
        except Exception:
            pass

    summary = (
        f"CalmStep 3D sustained engagement lasted {round(req.sustained_engagement_sec / 60, 1)} min "
        f"({eng_gain:+.1f}% vs {round(req.baseline_sustained_sec / 60, 1)} min flat-card baseline) with "
        f"{round(req.avg_interest_score)}% observed interaction interest. "
        f"Child achieved {req.independent_count} Independent, {req.cue_count} With Cue, and {req.prompt_count} With Prompt responses "
        f"({prompt_red:+.1f}% change in prompts vs baseline {req.baseline_prompts}) with {req.reset_recoveries} Calm Reset recovery cycle(s)."
    )
    return {"summary": summary, "source": "offline_deterministic_fallback"}


class CollabPlanRequest(BaseModel):
    age_years: int = 5
    preferred_language: str = "en"
    favorite_animals: List[str] = Field(default_factory=list)
    favorite_characters: List[str] = Field(default_factory=list)
    favorite_activities: List[str] = Field(default_factory=list)
    sensory_preferences: str = ""
    communication_preferences: str = ""
    therapist_objective: str = "Support emotion recognition and positive sharing skills"
    observation_themes: List[str] = Field(default_factory=list)
    previous_summary: str = ""
    difficulty_level: int = 1


def _build_rule_based_collab_plan(req: CollabPlanRequest) -> Dict[str, Any]:
    animal = (req.favorite_animals or ["friendly animals"])[0]
    fav_act = (req.favorite_activities or ["picture storytelling"])[0]
    joined_obs = " ".join(req.observation_themes + [req.therapist_objective]).lower()
    sharing_focus = "shar" in joined_obs or "turn" in joined_obs or "friend" in joined_obs
    emotion_focus = "emot" in joined_obs or "feel" in joined_obs or "sad" in joined_obs or "ang" in joined_obs or "happy" in joined_obs
    routine_focus = "brush" in joined_obs or "wash" in joined_obs or "routine" in joined_obs or "school" in joined_obs

    activities = []
    if emotion_focus or not sharing_focus:
        activities.append({
            "activity_type": "emotion_recognition",
            "title": f"Warm-Up: {animal.title()} Feelings Explorer",
            "instructions": f"Listen to Buddy voice narration and tap the matching emotion face with {animal} clues.",
            "duration_minutes": 6,
            "visual_materials": "Large illustrated expression cards + animated companion faces",
            "communication_support": req.communication_preferences or "Pointing, voice narration, or picture selection",
            "difficulty_level": req.difficulty_level,
        })
    if sharing_focus:
        activities.append({
            "activity_type": "interactive_story",
            "title": f"{animal.title()} & Friends Share Toys Story",
            "instructions": f"Interactive branching social story where {animal} practises sharing toys and taking turns with friends.",
            "duration_minutes": 8,
            "visual_materials": f"{animal.title()} toy cards & branching illustrated story scenes",
            "communication_support": "2–3 large choice cards + turn-taking visual cue",
            "difficulty_level": req.difficulty_level,
        })
    else:
        activities.append({
            "activity_type": "interactive_story",
            "title": f"{animal.title()}'s Kind Helper Adventure",
            "instructions": f"Branching social story themed around {fav_act} showing how to ask for help and greet a friend.",
            "duration_minutes": 7,
            "visual_materials": "Illustrated social story panels",
            "communication_support": "Voice narration + choice buttons",
            "difficulty_level": req.difficulty_level,
        })

    activities.append({
        "activity_type": "picture_matching",
        "title": f"{animal.title()} & Favorite Colors Matching",
        "instructions": f"Tap or drag matching {animal} and everyday object pairs cleanly at a calm pace.",
        "duration_minutes": 6,
        "visual_materials": "High-contrast tap/drag picture tiles",
        "communication_support": "Visual highlight cue after gentle wait interval",
        "difficulty_level": req.difficulty_level,
    })

    if routine_focus or req.difficulty_level >= 2:
        activities.append({
            "activity_type": "routine_sequencing",
            "title": "Step-by-Step Daily Routine Cards",
            "instructions": "Arrange 3–4 illustrated daily routine cards (washing hands / brushing teeth / school bag) in order.",
            "duration_minutes": 6,
            "visual_materials": "Numbered illustrated routine step cards",
            "communication_support": "Optional audio read-aloud for each step",
            "difficulty_level": req.difficulty_level,
        })

    activities.append({
        "activity_type": "communication_board",
        "title": "AAC Feelings & Needs Check-In Board",
        "instructions": "Practise expressing 'I need help', 'I want water', 'I need a break', or 'I am happy'.",
        "duration_minutes": 4,
        "visual_materials": "Big picture AAC communication tiles with instant voice output",
        "communication_support": "Spoken phrase playback + therapist alert badge",
        "difficulty_level": 1,
    })

    activities.append({
        "activity_type": "sensory_break",
        "title": "Gentle Floating Bubbles Sensory Reset",
        "instructions": "Slow breathing animation with soft floating bubbles — pause anytime without pressure.",
        "duration_minutes": 3,
        "visual_materials": "Soft pastel bubble breath sphere",
        "communication_support": req.sensory_preferences or "Low-brightness, calm audio pace",
        "difficulty_level": 1,
    })

    return {
        "title": f"Personalized {animal.title()} Collaboration Plan",
        "objective": req.therapist_objective,
        "difficulty_level": req.difficulty_level,
        "sensory_break_notes": req.sensory_preferences or "Keep audio soft and pause immediately with Sensory Break if discomfort appears.",
        "home_practice_notes": f"At home, spend 5–8 minutes practising {activities[1]['title']} using calm praise and real toys.",
        "activities": activities,
        "non_diagnostic_notice": "Therapist-editable suggestion based solely on interests and reported home observations; not a clinical diagnosis.",
    }


@router.post("/collab-plan")
async def generate_collaborative_session_plan(req: CollabPlanRequest):
    """Anonymized server-side Gemini session planner (no child names, photos, videos, or PII ever sent)."""
    settings = get_settings()
    prompt = (
        "You are assisting a qualified behavioral therapist planning a session for an anonymized child aged "
        f"{req.age_years} (no identity provided). Preferred language code: {req.preferred_language}. "
        f"Interests: animals={req.favorite_animals}, characters={req.favorite_characters}, activities={req.favorite_activities}. "
        f"Sensory notes: {req.sensory_preferences or 'standard calm settings'}. "
        f"Communication preference: {req.communication_preferences or 'visual cards and simple spoken phrases'}. "
        f"Reported parent observation themes (non-identifiable): {req.observation_themes}. "
        f"Therapist objective: {req.therapist_objective}. "
        f"Difficulty level (1-3): {req.difficulty_level}. Previous summary: {req.previous_summary or 'None'}. "
        "Suggest personalized activities tying the child's interests to the therapist objective (e.g., if they love animals and struggle sharing toys, build an animal-themed sharing story). "
        "NEVER make medical diagnoses or treatment decisions. Return strict JSON with keys: "
        "title, objective, difficulty_level, sensory_break_notes, home_practice_notes, "
        "activities (array of 4-6 items, each with activity_type in [emotion_recognition, interactive_story, picture_matching, routine_sequencing, communication_board, sensory_break, story_3d_video], "
        "title, instructions, duration_minutes, visual_materials, communication_support, difficulty_level)."
    )

    if settings.ai_enabled and settings.gemini_api_key:
        try:
            raw = await call_gemini_json(prompt, timeout_seconds=12.0)
            acts = raw.get("activities")
            if isinstance(acts, list) and len(acts) >= 3:
                allowed = {
                    "emotion_recognition",
                    "interactive_story",
                    "picture_matching",
                    "routine_sequencing",
                    "communication_board",
                    "sensory_break",
                    "story_3d_video",
                }
                cleaned_acts = []
                for idx, item in enumerate(acts[:6]):
                    atype = item.get("activity_type", "interactive_story")
                    if atype not in allowed:
                        atype = "interactive_story"
                    cleaned_acts.append({
                        "activity_type": atype,
                        "title": str(item.get("title") or f"Activity {idx + 1}")[:120],
                        "instructions": str(item.get("instructions") or "Follow visual cues together.")[:320],
                        "duration_minutes": max(2, min(20, int(item.get("duration_minutes") or 5))),
                        "visual_materials": str(item.get("visual_materials") or "Illustrated activity cards")[:180],
                        "communication_support": str(item.get("communication_support") or "Voice & visual choices")[:180],
                        "difficulty_level": max(1, min(3, int(item.get("difficulty_level") or req.difficulty_level))),
                    })
                return {
                    "plan": {
                        "title": str(raw.get("title") or "AI-Assisted Personalized Plan")[:140],
                        "objective": req.therapist_objective,
                        "difficulty_level": req.difficulty_level,
                        "sensory_break_notes": str(raw.get("sensory_break_notes") or "Offer Sensory Break anytime.")[:280],
                        "home_practice_notes": str(raw.get("home_practice_notes") or "Practise together for 5 minutes at home.")[:280],
                        "activities": cleaned_acts,
                        "non_diagnostic_notice": "AI suggestion for therapist review only; not a diagnosis or autonomous clinical decision.",
                    },
                    "source": "gemini_ai",
                }
        except Exception:
            pass

    return {"plan": _build_rule_based_collab_plan(req), "source": "rule_based_fallback"}
