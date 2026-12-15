# EngageAble AI — Adaptive Therapy & Accessible Learning Companion

**Tagline:** *Every Response Shapes the Next Question.*  
**Hackathon:** CUREX – Healthcare Hackathon | **Problem Statement 13:** The Disengaged Child  
**Category:** Artificial Intelligence, Healthcare, Special Education & Assistive Technology

---

## Prototype Notice
EngageAble AI is an educational and behavioral therapy-support prototype. It **does not diagnose** intellectual disabilities, medical conditions, emotional disorders, or cognitive impairments. All preloaded participant histories (`EA-101`, `EA-102`, `EA-103`) are **simulated demonstration profiles**, and the platform requires clinical validation, privacy review, and security testing prior to real-world deployment.

---

## Core Architecture
- **Therapist decides WHAT to teach:** Natural-language objective planning, 13 educational templates, PDF worksheet import (PDF.js), difficulty boundaries, language selection (`English`, `Kannada`, `Hindi`, `Tamil`), and adaptive thresholds.
- **AI adapts HOW to teach:** Hybrid **Grok AI / Google Gemini / Deterministic Offline Adaptive Engine** with strict Pydantic & Zod output validation, objective preservation lock, prompt fading hierarchy (`Level 0–4`), and hypothesis-driven difficulty mapping.
- **Child interacts naturally:** Distraction-free learning interface featuring **Buddy** (7 animated states), 10 interactive activity engines (`Emotion Explorer`, `Interactive Social Stories`, `Memory Match`, `Drag-and-Drop Learning`, `Daily Routine Sequencing`, `Voice Conversation`, `Object Recognition`, `Picture Communication AAC Board`, `Virtual Social Scenarios`, `Therapist-Led Real-World Activity`), Learning Garden rewards, optional local hand-gesture selection, and immediate Break/Stop controls.
- **Automatic Documentation:** Event-driven SQLite analytics, sample-count & evidence-sufficiency labels, Baseline Comparison calculator (`N/A` zero-denominator safe), and downloadable PDF reports via `jsPDF`.

---

## Quick Start (Windows PowerShell)

### Option 1: One-Command Startup Script
From the repository root (`c:\Users\DELL\Desktop\hackaton`):
```powershell
.\start.ps1
```
Then open `http://127.0.0.1:5173` in your browser.

### Option 2: Manual Setup & Run

#### 1. Configure Environment Variables
Copy `.env.example` to `.env` (server-side only — never expose keys in frontend code):
```powershell
Copy-Item .env.example .env
```
Edit `.env` to configure `AI_PROVIDER` (`grok`, `gemini`, or `offline`), `GROK_API_KEY`, `GROK_MODEL`, `GEMINI_API_KEY`, or leave keys blank to run cleanly in **Offline Adaptive Mode**.

#### 2. Backend Setup (FastAPI + SQLite)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

#### 3. Frontend Setup (React + TypeScript + Vite)
Open a second PowerShell window:
```powershell
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

---

## Running Automated Tests

### Backend Unit & API Tests (Pytest)
```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

### Frontend Unit Tests & Production Build (Vitest + Vite)
```powershell
cd frontend
npm run test
npm run build
```

### End-to-End Browser Tests (Playwright)
With backend (`8000`) and frontend (`5173`) running:
```powershell
cd frontend
npm run test:e2e
```

---

See [ARCHITECTURE.md](docs/ARCHITECTURE.md) and [supabase/schema.sql](supabase/schema.sql) for architecture, privacy guarantees, and database setup.

---

## Cloud Integrations & Hosting (Vercel + Supabase + Firebase)

- **Vercel Full-Stack Hosting:** Configured via [vercel.json](vercel.json) and [api/index.py](api/index.py) to serve the Vite React build from `frontend/dist` and FastAPI backend endpoints under `/api/*`. Set `GEMINI_API_KEY`, `AI_PROVIDER=gemini`, `GEMINI_MODEL=gemini-3-flash-preview`, `AUTH_SECRET`, and `DATABASE_URL` in Vercel Project Environment Variables.
- **Supabase PostgreSQL:** [backend/app/config.py](backend/app/config.py) and [backend/app/database/session.py](backend/app/database/session.py) natively normalize Supabase Postgres `DATABASE_URL` strings (`postgresql+psycopg://...` with SSL) and auto-create/seed tables on first boot; [supabase/schema.sql](supabase/schema.sql) is also included for manual inspection.
- **Google Firebase:** [frontend/src/services/firebase.ts](frontend/src/services/firebase.ts) integrates optional Firebase Authentication, Analytics, and pseudonymous Firestore session sync via `VITE_FIREBASE_*` environment variables (`frontend/.env.example`), while remaining 100% functional in offline demo mode without credentials.

---

## Key Features & Routes

- `/` — Landing Page & One-Click Guided Demo Entry
- `/login` & `/register` — Therapist Authentication & One-Click Demo Login
- `/dashboard` — Therapist Intelligence Overview
- `/children` & `/children/:id` — Pseudonymous Child Profiles, Automatic Learning Profile & Baseline Comparison
- `/planner` & `/planner/preview/:planId` — Smart Natural-Language Session Planner & PDF Worksheet Import
- `/library` — Interactive Activity Library (10 multimodal activities)
- `/session/:sessionId` — Full-Screen Child Learning Environment with Buddy
- `/observer/:sessionId` — Optional Live Therapist Observer (BroadcastChannel + WebSocket)
- `/analytics` & `/sessions/:id/analytics` — Session Analytics & Adaptation Timeline
- `/history` — Session History & Simulated Replay
- `/reports` — Editable Post-Session Reports & PDF Export
- `/settings/accessibility` & `/settings/ai` — WCAG 2.2 AA Preferences & Grok/Gemini/Offline Configuration
- `/demo` — Guided Hackathon Scenario ("Understanding Emotions")
