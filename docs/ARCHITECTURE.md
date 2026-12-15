# EngageAble AI — System Architecture & Adaptive Policy

## 1. Design Principle
- **Therapist decides WHAT to teach**: Primary & secondary learning objectives, permitted activity types, difficulty range, language, and adaptive thresholds.
- **AI adapts HOW to teach**: Real-time prompt fading (`Level 0..4`), choice-count reduction, vocabulary simplification, interest-based personalisation, and non-diagnostic skill difficulty mapping.
- **Zero-Diagnosis Guarantee**: All observations describe directly observable task interactions and evidence sufficiency (`insufficient < 3`, `emerging 3-5`, `moderate 6-9`, `sufficient >= 10`). Banned clinical/diagnostic terms are blocked by `backend/app/ai/safety_validator.py`.

## 2. Hybrid AI & Offline Architecture
1. **Live AI Mode (`grok` / `gemini`)**: Server-side orchestrator (`backend/app/ai/orchestrator.py`) sends minimal pseudonymous learning context (no PII, no audio/video) to Grok (`https://api.x.ai/v1/chat/completions`) or Gemini (`generativelanguage.googleapis.com`).
2. **Strict Validation Gate**: Every AI JSON response is checked against Pydantic (`NextQuestionPayload`), strict `objectiveId` lock, `[min_difficulty, max_difficulty]` bounds, permitted activity types, and diagnostic safety filters.
3. **Resilient Offline Adaptive Fallback**: If credentials are missing, network is offline, or an API call times out/fails validation, `select_offline_next_question` deterministically selects and personalises the next activity from the approved local question bank and tags `fallbackUsed: true`.

## 3. Privacy & Data Handling
- Pseudonymous participant IDs (`EA-101`, `EA-102`, `EA-103`).
- Optional browser speech recognition requires explicit consent and classifies unclear speech as `uncertain` rather than `incorrect`.
- Optional local camera gesture input runs exclusively on an in-browser `<canvas>` with zero video recording or server upload.
- Simulated demo profiles and histories are explicitly tagged `SIMULATED`.
