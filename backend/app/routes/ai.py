"""AI provider status, configuration, and connectivity diagnostics (zero secret leakage)."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.ai.gemini_client import check_gemini_connectivity
from app.ai.grok_client import check_grok_connectivity
from app.config import get_settings
from app.database.session import get_db
from app.models.entities import AIConfiguration
from app.schemas.ai_schemas import AIConfigUpdate, AIStatusResponse

router = APIRouter(prefix="/api/ai", tags=["ai"])


@router.get("/status", response_model=AIStatusResponse)
def get_ai_status(db: Session = Depends(get_db)):
    settings = get_settings()
    cfg = db.get(AIConfiguration, "default")
    return AIStatusResponse(
        active_provider=cfg.active_provider if cfg else settings.ai_provider,
        ai_enabled=(cfg.ai_enabled if cfg else settings.ai_enabled),
        grok_configured=bool(settings.grok_api_key),
        grok_model=(cfg.grok_model if cfg else settings.grok_model),
        gemini_configured=bool(settings.gemini_api_key),
        gemini_model=(cfg.gemini_model if cfg else settings.gemini_model),
        offline_fallback_ready=True,
        strict_objective_lock=(cfg.strict_objective_lock if cfg else True),
        default_thresholds=(cfg.default_thresholds if cfg else {}),
    )


@router.put("/config", response_model=AIStatusResponse)
def update_ai_config(req: AIConfigUpdate, db: Session = Depends(get_db)):
    cfg = db.get(AIConfiguration, "default")
    if not cfg:
        cfg = AIConfiguration(id="default")
        db.add(cfg)
    cfg.active_provider = req.active_provider
    cfg.ai_enabled = req.ai_enabled
    if req.grok_model:
        cfg.grok_model = req.grok_model
    if req.gemini_model:
        cfg.gemini_model = req.gemini_model
    if req.timeout_seconds is not None:
        cfg.timeout_seconds = req.timeout_seconds
    if req.max_retries is not None:
        cfg.max_retries = req.max_retries
    if req.strict_objective_lock is not None:
        cfg.strict_objective_lock = req.strict_objective_lock
    if req.default_thresholds is not None:
        cfg.default_thresholds = req.default_thresholds
    db.commit()
    db.refresh(cfg)
    return get_ai_status(db)


@router.post("/test")
async def test_ai_connection(provider: str = "grok"):
    if provider == "grok":
        return await check_grok_connectivity()
    if provider == "gemini":
        return await check_gemini_connectivity()
    return {"ok": True, "provider": "offline", "mode": "deterministic_offline_adaptive"}
