"""End-to-end FastAPI API tests covering P0/P1 workflows, offline fallback, uncertainty, and reporting."""

import os
from fastapi.testclient import TestClient

os.environ["DATABASE_URL"] = "sqlite:///./test_engageable.db"
os.environ["AI_PROVIDER"] = "offline"
os.environ["AI_ENABLED"] = "false"

from app.database.migrations import run_migrations
from app.database.seed import seed_database
from app.database.session import SessionLocal
from app.main import app


def setup_module(_module):
    if os.path.exists("test_engageable.db"):
        os.remove("test_engageable.db")
    run_migrations()
    db = SessionLocal()
    try:
        seed_database(db, force_demo_reset=True)
    finally:
        db.close()


def teardown_module(_module):
    if os.path.exists("test_engageable.db"):
        try:
            os.remove("test_engageable.db")
        except OSError:
            pass


def test_full_adaptive_session_and_reporting_workflow():
    with TestClient(app) as client:
        # 1. Health & AI status
        h = client.get("/api/health")
        assert h.status_code == 200
        assert h.json()["status"] == "ok"

        ai_st = client.get("/api/ai/status")
        assert ai_st.status_code == 200
        assert ai_st.json()["offline_fallback_ready"] is True

        # 2. Demo login & child creation
        auth_res = client.post("/api/auth/demo-login")
        assert auth_res.status_code == 200
        assert auth_res.json()["therapist"]["email"] == "demo@engageable.ai"

        child_res = client.post(
            "/api/children",
            json={
                "display_name": "Riya Test",
                "age_range": "6-8 years",
                "preferred_language": "en",
                "interests": ["animals"],
                "favourite_animals": ["puppy"],
                "learning_objectives": ["emotion_recognition"],
            },
        )
        assert child_res.status_code == 201
        child = child_res.json()

        # 3. Generate session plan from natural language
        plan_res = client.post(
            "/api/session-plans/generate",
            json={
                "child_id": child["id"],
                "natural_language_goal": "Teach recognising happiness and sadness with animal stories.",
                "num_activities": 4,
                "starting_difficulty": 1,
                "max_difficulty": 3,
            },
        )
        assert plan_res.status_code == 201
        plan = plan_res.json()
        assert plan["primary_objective_id"] == "emotion_recognition"

        # 4. Start session -> first question should be "Which face is happy?"
        start_res = client.post(
            "/api/sessions/start",
            json={"child_id": child["id"], "session_plan_id": plan["id"], "mode": "offline_adaptive"},
        )
        assert start_res.status_code == 201
        sess_data = start_res.json()
        sess_id = sess_data["session"]["id"]
        q1 = sess_data["current_question"]
        assert q1["objectiveId"] == "emotion_recognition"
        assert "happy" in q1["questionText"].lower()

        # 5. Submit incorrect answer -> dynamically switches to simplified smiling face (2 choices)
        r1 = client.post(
            f"/api/sessions/{sess_id}/response",
            json={
                "question_id": q1["questionId"],
                "response_value": "sad",
                "response_method": "touch",
                "response_time_ms": 3400,
            },
        )
        assert r1.status_code == 200
        q2 = r1.json()["next_question"]
        assert q2["questionId"] == "q_emo_smiling_2choice"
        assert len(q2["answerOptions"]) == 2
        assert q2["objectiveId"] == "emotion_recognition"

        # 6. Submit uncertain speech -> classified uncertain, NOT incorrect!
        r2 = client.post(
            f"/api/sessions/{sess_id}/response",
            json={
                "question_id": q2["questionId"],
                "response_value": "hmm",
                "response_method": "spoken",
                "speech_confidence": 0.35,
                "response_time_ms": 4000,
            },
        )
        assert r2.status_code == 200
        assert r2.json()["recorded_attempt"]["correctness"] == "uncertain"

        # 7. Submit correct answer -> advances within same objective
        q3 = r2.json()["next_question"]
        r3 = client.post(
            f"/api/sessions/{sess_id}/response",
            json={
                "question_id": q3["questionId"],
                "response_value": q3["correctAnswer"],
                "response_method": "touch",
                "response_time_ms": 2200,
            },
        )
        assert r3.status_code == 200
        assert r3.json()["recorded_attempt"]["correctness"] in {"independent_correct", "assisted_correct"}

        # 8. Pause & ensure blocked response while paused, then resume
        p_res = client.post(f"/api/sessions/{sess_id}/pause?is_break=true")
        assert p_res.status_code == 200
        assert p_res.json()["session"]["status"] == "break"

        blocked = client.post(
            f"/api/sessions/{sess_id}/response",
            json={"question_id": "any", "response_value": "happy", "response_method": "touch"},
        )
        assert blocked.status_code == 200
        assert blocked.json()["blocked"] is True

        res_res = client.post(f"/api/sessions/{sess_id}/resume")
        assert res_res.status_code == 200
        assert res_res.json()["session"]["status"] == "active"

        # 9. End session and verify report + analytics trace exactly to recorded events
        end_res = client.post(f"/api/sessions/{sess_id}/end", json={"stop_reason": "completed_normally"})
        assert end_res.status_code == 200
        rep_id = end_res.json()["report_id"]

        rep_res = client.get(f"/api/reports/{rep_id}")
        assert rep_res.status_code == 200
        rep = rep_res.json()
        assert rep["summary_metrics"]["questions_attempted"] == 3
        assert rep["summary_metrics"]["incorrect"] == 1
        assert rep["summary_metrics"]["uncertain"] == 1
        assert rep["summary_metrics"]["break_requests"] == 1

        # 10. Approve report
        app_res = client.post(f"/api/reports/{rep_id}/approve", json={"approve": True, "therapist_comments": "Verified."})
        assert app_res.status_code == 200
        assert app_res.json()["approval_status"] == "approved"

        # 11. Baseline comparison calculation via API (zero denominator & valid calculation)
        b_res = client.post(
            "/api/baselines",
            json={
                "child_id": child["id"],
                "objective_id": "emotion_recognition",
                "label": "Traditional Session",
                "session_date": "2026-12-10",
                "meaningful_participation_minutes": 5.0,
                "confirmed_human_prompts": 10,
            },
        )
        assert b_res.status_code == 201
        assert b_res.json()["therapist_prompt_reduction_pct"] == 100.0


def test_repeated_struggle_triggers_break_suggestion_and_grok_fallback(monkeypatch):
    from app.config import get_settings

    # Simulate Grok mode enabled with unreachable endpoint -> must gracefully fall back to offline_adaptive
    settings = get_settings()
    monkeypatch.setattr(settings, "ai_enabled", True)
    monkeypatch.setattr(settings, "grok_api_key", "invalid_test_key")
    monkeypatch.setattr(settings, "grok_api_url", "http://127.0.0.1:59999/unreachable")

    with TestClient(app) as client:
        c = client.post("/api/children", json={"display_name": "Fallback Kid"}).json()
        s = client.post(
            "/api/sessions/start",
            json={"child_id": c["id"], "mode": "grok", "objective_id": "emotion_recognition"},
        ).json()
        assert s["current_question"]["generationSource"] == "offline_adaptive"
        assert s["current_question"]["fallbackUsed"] is True

        sess_id = s["session"]["id"]
        q = s["current_question"]
        for _ in range(3):
            resp = client.post(
                f"/api/sessions/{sess_id}/response",
                json={"question_id": q["questionId"], "response_value": "wrong_option", "response_method": "touch"},
            ).json()
            q = resp["next_question"]
        assert resp["suggest_break"] is True

        # Stopping session prevents subsequent question submission
        end_r = client.post(f"/api/sessions/{sess_id}/end", json={"stop_reason": "child_stop", "initiated_by": "child"})
        assert end_r.status_code == 200
        assert end_r.json()["session"]["status"] == "stopped"
        blocked = client.post(
            f"/api/sessions/{sess_id}/response",
            json={"question_id": q["questionId"], "response_value": "happy", "response_method": "touch"},
        ).json()
        assert blocked["blocked"] is True

        # CalmStep twist & summary fallback verification
        twist = client.post("/api/calmstep/twist", json={"category": "Emotions", "adaptation_mode": "simplified"})
        assert twist.status_code == 200
        assert len(twist.json()["activity"]["options"]) == 3
        assert len(twist.json()["activity"]["simplifiedOptions"]) == 2

        summary = client.post(
            "/api/calmstep/summary",
            json={
                "sustained_engagement_sec": 320,
                "baseline_sustained_sec": 195,
                "independent_count": 4,
                "cue_count": 2,
                "prompt_count": 1,
                "baseline_prompts": 11,
                "reset_recoveries": 1,
                "avg_interest_score": 88.0,
            },
        )
        assert summary.status_code == 200
        assert "summary" in summary.json()

        # Google OAuth therapist session exchange
        g_res = client.post(
            "/api/auth/google-session",
            json={
                "email": "dr.meera.google@clinic.example",
                "name": "Dr. Meera Google",
                "firebase_uid": "uid_test_12345",
            },
        )
        assert g_res.status_code == 200
        g_data = g_res.json()
        assert g_data["mode"] == "google"
        assert g_data["therapist"]["email"] == "dr.meera.google@clinic.example"
        assert len(g_data["access_token"]) > 10

