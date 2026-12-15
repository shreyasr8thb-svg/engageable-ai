-- EngageAble AI — Supabase PostgreSQL Schema
-- Optional manual DDL (SQLAlchemy also auto-creates & seeds all tables on first startup)

CREATE TABLE IF NOT EXISTS therapists (
  id VARCHAR(64) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(120) NOT NULL,
  password_hash VARCHAR(256) NOT NULL,
  role VARCHAR(64) DEFAULT 'Behavioral Therapist',
  clinic_name VARCHAR(160) DEFAULT 'EngageAble Support Center',
  is_demo BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS child_profiles (
  id VARCHAR(64) PRIMARY KEY,
  participant_id VARCHAR(64) UNIQUE NOT NULL,
  display_name VARCHAR(120) NOT NULL,
  age_range VARCHAR(40) DEFAULT '6-8 years',
  preferred_language VARCHAR(16) DEFAULT 'en',
  communication_method VARCHAR(64) DEFAULT 'touch_and_voice',
  interests JSONB DEFAULT '[]'::jsonb,
  favourite_animals JSONB DEFAULT '[]'::jsonb,
  favourite_colours JSONB DEFAULT '[]'::jsonb,
  favourite_objects JSONB DEFAULT '[]'::jsonb,
  favourite_activities JSONB DEFAULT '[]'::jsonb,
  reading_preferences JSONB DEFAULT '{}'::jsonb,
  audio_preferences JSONB DEFAULT '{}'::jsonb,
  sensory_preferences JSONB DEFAULT '{}'::jsonb,
  accessibility_requirements JSONB DEFAULT '{}'::jsonb,
  learning_objectives JSONB DEFAULT '[]'::jsonb,
  min_difficulty INTEGER DEFAULT 1,
  max_difficulty INTEGER DEFAULT 4,
  guardian_consent_status VARCHAR(32) DEFAULT 'verified',
  therapist_notes TEXT DEFAULT '',
  is_simulated BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS consent_records (
  id VARCHAR(64) PRIMARY KEY,
  child_id VARCHAR(64) REFERENCES child_profiles(id) ON DELETE CASCADE,
  participant_id VARCHAR(64) NOT NULL,
  guardian_consent_granted BOOLEAN DEFAULT TRUE,
  child_assent_status VARCHAR(32) DEFAULT 'assented',
  camera_gesture_permitted BOOLEAN DEFAULT FALSE,
  mic_speech_permitted BOOLEAN DEFAULT FALSE,
  recorded_by VARCHAR(120) DEFAULT 'Therapist',
  notes TEXT DEFAULT '',
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS learning_objectives (
  id VARCHAR(64) PRIMARY KEY,
  code VARCHAR(64) UNIQUE NOT NULL,
  title VARCHAR(160) NOT NULL,
  domain VARCHAR(64) NOT NULL,
  description TEXT NOT NULL,
  target_skills JSONB DEFAULT '[]'::jsonb,
  default_activity_types JSONB DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS activities (
  id VARCHAR(64) PRIMARY KEY,
  activity_type VARCHAR(64) UNIQUE NOT NULL,
  title VARCHAR(160) NOT NULL,
  domain VARCHAR(64) NOT NULL,
  description TEXT NOT NULL,
  supported_objectives JSONB DEFAULT '[]'::jsonb,
  config_schema JSONB DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS session_plans (
  id VARCHAR(64) PRIMARY KEY,
  child_id VARCHAR(64) REFERENCES child_profiles(id) ON DELETE CASCADE,
  therapist_id VARCHAR(64) DEFAULT 'th_demo',
  title VARCHAR(180) NOT NULL,
  natural_language_goal TEXT DEFAULT '',
  primary_objective_id VARCHAR(64) NOT NULL,
  secondary_objective_ids JSONB DEFAULT '[]'::jsonb,
  duration_minutes INTEGER DEFAULT 15,
  num_activities INTEGER DEFAULT 5,
  starting_difficulty INTEGER DEFAULT 1,
  max_difficulty INTEGER DEFAULT 3,
  teaching_language VARCHAR(16) DEFAULT 'en',
  communication_methods JSONB DEFAULT '[]'::jsonb,
  permitted_question_types JSONB DEFAULT '[]'::jsonb,
  permitted_assistance_methods JSONB DEFAULT '[]'::jsonb,
  child_interests JSONB DEFAULT '[]'::jsonb,
  processing_time_seconds INTEGER DEFAULT 15,
  break_interval_questions INTEGER DEFAULT 5,
  animation_enabled BOOLEAN DEFAULT TRUE,
  audio_enabled BOOLEAN DEFAULT TRUE,
  mascot_enabled BOOLEAN DEFAULT TRUE,
  rewards_enabled BOOLEAN DEFAULT TRUE,
  adaptive_thresholds JSONB DEFAULT '{}'::jsonb,
  planned_steps JSONB DEFAULT '[]'::jsonb,
  status VARCHAR(32) DEFAULT 'draft',
  ai_generation_source VARCHAR(64) DEFAULT 'offline_adaptive',
  is_template BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  id VARCHAR(64) PRIMARY KEY,
  session_plan_id VARCHAR(64) REFERENCES session_plans(id) ON DELETE SET NULL,
  child_id VARCHAR(64) REFERENCES child_profiles(id) ON DELETE CASCADE,
  participant_id VARCHAR(64) NOT NULL,
  therapist_id VARCHAR(64) DEFAULT 'th_demo',
  mode VARCHAR(32) DEFAULT 'offline_adaptive',
  status VARCHAR(32) DEFAULT 'active',
  active_objective_id VARCHAR(64) DEFAULT 'emotion_recognition',
  current_question_index INTEGER DEFAULT 0,
  current_difficulty INTEGER DEFAULT 1,
  current_assistance_level INTEGER DEFAULT 0,
  current_question_json JSONB,
  audio_enabled BOOLEAN DEFAULT TRUE,
  mascot_enabled BOOLEAN DEFAULT TRUE,
  rewards_enabled BOOLEAN DEFAULT TRUE,
  teaching_language VARCHAR(16) DEFAULT 'en',
  break_count INTEGER DEFAULT 0,
  confirmed_human_prompts INTEGER DEFAULT 0,
  stop_reason VARCHAR(120),
  is_simulated BOOLEAN DEFAULT FALSE,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  paused_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  duration_seconds INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS calmstep_sessions (
  id VARCHAR(64) PRIMARY KEY,
  participant_id VARCHAR(64) NOT NULL,
  status VARCHAR(32) DEFAULT 'active',
  adaptation_mode VARCHAR(32) DEFAULT 'standard',
  sustained_engagement_sec INTEGER DEFAULT 0,
  independent_count INTEGER DEFAULT 0,
  cue_count INTEGER DEFAULT 0,
  prompt_count INTEGER DEFAULT 0,
  reset_recoveries INTEGER DEFAULT 0,
  avg_interest_score REAL DEFAULT 0,
  is_demo BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS calmstep_events (
  id VARCHAR(64) PRIMARY KEY,
  session_id VARCHAR(64) REFERENCES calmstep_sessions(id) ON DELETE CASCADE,
  activity_id VARCHAR(80) NOT NULL,
  activity_title VARCHAR(160) NOT NULL,
  category VARCHAR(64) NOT NULL,
  response_tier VARCHAR(32) NOT NULL,
  adaptation_mode VARCHAR(32) NOT NULL,
  interest_score REAL DEFAULT 0,
  learning_curve_score REAL DEFAULT 0,
  duration_sec INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
