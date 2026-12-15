"""xAI Grok API client (server-side only)."""

from typing import Any, Dict
import httpx

from app.ai.prompts import BUDDY_SYSTEM_PROMPT
from app.ai.safety_validator import extract_json_object
from app.config import get_settings


async def call_grok_json(
    user_prompt: str,
    model_override: str | None = None,
    timeout_seconds: float = 12.0,
) -> Dict[str, Any]:
    """Call Grok chat completions endpoint and parse JSON object."""
    settings = get_settings()
    api_key = settings.grok_api_key
    if not api_key:
        raise RuntimeError("GROK_API_KEY is not configured")

    model = model_override or settings.grok_model or "grok-3-mini"
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }
    body = {
        "model": model,
        "messages": [
            {"role": "system", "content": BUDDY_SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
        "temperature": 0.4,
        "response_format": {"type": "json_object"},
    }

    async with httpx.AsyncClient(timeout=timeout_seconds) as client:
        resp = await client.post(settings.grok_api_url, headers=headers, json=body)
        if resp.status_code >= 400:
            # Never echo secrets; include sanitized status info
            raise RuntimeError(f"Grok API error HTTP {resp.status_code}: {resp.text[:200]}")
        data = resp.json()

    choices = data.get("choices") or []
    if not choices:
        raise RuntimeError("Grok API returned empty choices")
    content = choices[0].get("message", {}).get("content", "")
    return extract_json_object(content)


async def check_grok_connectivity(timeout_seconds: float = 8.0) -> Dict[str, Any]:
    """Verify whether the configured Grok API key & endpoint respond cleanly."""
    settings = get_settings()
    if not settings.grok_api_key:
        return {"ok": False, "provider": "grok", "reason": "GROK_API_KEY not set"}
    try:
        result = await call_grok_json(
            'Return JSON exactly {"status":"ok","agent":"Buddy"}',
            timeout_seconds=timeout_seconds,
        )
        return {"ok": True, "provider": "grok", "model": settings.grok_model, "response": result}
    except Exception as exc:
        msg = f"{type(exc).__name__}: {exc}".strip(": ")
        return {"ok": False, "provider": "grok", "model": settings.grok_model, "reason": msg[:220]}
