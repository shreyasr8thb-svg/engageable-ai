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
