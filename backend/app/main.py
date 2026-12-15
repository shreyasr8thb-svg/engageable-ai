"""EngageAble AI FastAPI application entrypoint."""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database.session import ensure_database_ready
from app.routes import ai, auth, baselines, calmstep, children, health, reports, session_plans, sessions, settings as settings_routes


@asynccontextmanager
async def lifespan(_app: FastAPI):
    ensure_database_ready()
    yield


def create_app() -> FastAPI:
    cfg = get_settings()
    app = FastAPI(
        title="EngageAble AI Backend",
        description="Adaptive AI-assisted behavioral therapy and accessible educational support platform.",
        version=cfg.app_version,
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],  # Local hackathon & multi-device observer compatibility
        allow_credentials=False,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(health.router)
    app.include_router(auth.router)
    app.include_router(children.router)
    app.include_router(session_plans.router)
    app.include_router(sessions.router)
    app.include_router(reports.router)
    app.include_router(baselines.router)
    app.include_router(ai.router)
    app.include_router(calmstep.router)
    app.include_router(settings_routes.router)
    return app


app = create_app()
