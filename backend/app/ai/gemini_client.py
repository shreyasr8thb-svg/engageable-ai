"""Google Gemini REST API client (server-side only)."""

from typing import Any, Dict
import httpx

from app.ai.prompts import BUDDY_SYSTEM_PROMPT
from app.ai.safety_validator import extract_json_object
from app.config import get_settings


async def call_gemini_json(
    user_prompt: str,
    model_override: str | None = None,
    timeout_seconds: float = 12.0,
) -> Dict[str, Any]:
    """Call Google Gemini generateContent endpoint and parse structured JSON."""
    settings = get_settings()
    api_key = settings.gemini_api_key
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured")

    model = model_override or settings.gemini_model or "gemini-2.0-flash"
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    body = {
        "systemInstruction": {"parts": [{"text": BUDDY_SYSTEM_PROMPT}]},
        "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
        "generationConfig": {
            "temperature": 0.35,
            "responseMimeType": "application/json",
        },
    }

    async with httpx.AsyncClient(timeout=timeout_seconds) as client:
        resp = await client.post(url, json=body)
        if resp.status_code >= 400:
            raise RuntimeError(f"Gemini API error HTTP {resp.status_code}: {resp.text[:200]}")
        data = resp.json()

    candidates = data.get("candidates") or []
    if not candidates:
        raise RuntimeError("Gemini API returned empty candidates")
    parts = candidates[0].get("content", {}).get("parts", [])
    text = "".join(p.get("text", "") for p in parts)
    return extract_json_object(text)


async def check_gemini_connectivity(timeout_seconds: float = 15.0) -> Dict[str, Any]:
    settings = get_settings()
    if not settings.gemini_api_key:
        return {"ok": False, "provider": "gemini", "reason": "GEMINI_API_KEY not set"}
    try:
        result = await call_gemini_json(
            'Return JSON exactly {"status":"ok","agent":"Buddy"}',
            timeout_seconds=timeout_seconds,
        )
        return {"ok": True, "provider": "gemini", "model": settings.gemini_model, "response": result}
    except Exception as exc:
        msg = f"{type(exc).__name__}: {exc}".strip(": ")
        return {"ok": False, "provider": "gemini", "model": settings.gemini_model, "reason": msg[:220]}
