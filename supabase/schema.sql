-- EngageAble AI (CalmStep) — Parent–Therapist Collaborative Therapy Platform
-- Complete Supabase PostgreSQL Schema, Row Level Security (RLS), Private Storage & Realtime Setup
-- CUREX 12-Hour Healthcare Hackathon

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. PROFILES (Role locked after creation; cannot be mutated from client)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('parent', 'therapist')),
  phone TEXT DEFAULT '',
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'kn', 'hi', 'ta')),
  avatar_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.prevent_profile_role_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    RAISE EXCEPTION 'Role modification is not permitted from client requests.';
  END IF;
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_profile_role_change ON public.profiles;
CREATE TRIGGER trg_prevent_profile_role_change
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_role_change();

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  requested_role TEXT;
  user_name TEXT;
BEGIN
  requested_role := COALESCE(NEW.raw_user_meta_data->>'role', 'parent');
  IF requested_role NOT IN ('parent', 'therapist') THEN
    requested_role := 'parent';
  END IF;
  user_name := COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), split_part(NEW.email, '@', 1));

  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (NEW.id, NEW.email, user_name, requested_role)
  ON CONFLICT (id) DO NOTHING;

  IF requested_role = 'therapist' THEN
    INSERT INTO public.therapist_profiles (id, specialization, clinic_name)
    VALUES (NEW.id, 'Behavioral & Developmental Therapy', 'EngageAble Collaborative Clinic')
    ON CONFLICT (id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- 2. CHILDREN (Pseudonymized/minimal clinical details; sensitive fields optional)
CREATE TABLE IF NOT EXISTS public.children (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  age_years INTEGER CHECK (age_years BETWEEN 2 AND 18),
  avatar_storage_path TEXT DEFAULT '',
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'kn', 'hi', 'ta')),
  favorite_characters TEXT[] NOT NULL DEFAULT '{}',
  favorite_animals TEXT[] NOT NULL DEFAULT '{}',
  favorite_activities TEXT[] NOT NULL DEFAULT '{}',
  communication_preferences TEXT DEFAULT '',
  sensory_preferences TEXT DEFAULT '',
  known_triggers TEXT DEFAULT '',
  learning_difficulties TEXT DEFAULT '',
  additional_notes TEXT DEFAULT '',
  companion_avatar TEXT NOT NULL DEFAULT 'elephant' CHECK (companion_avatar IN ('elephant', 'rabbit', 'panda', 'teddy')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. THERAPIST PROFILES (Public directory metadata for parents selecting a therapist)
CREATE TABLE IF NOT EXISTS public.therapist_profiles (
  id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  specialization TEXT NOT NULL DEFAULT 'Behavioral Therapy (Ages 3-8)',
  qualifications TEXT NOT NULL DEFAULT 'M.Sc. Clinical & Developmental Psychology',
  experience_years INTEGER NOT NULL DEFAULT 3,
  languages_spoken TEXT[] NOT NULL DEFAULT ARRAY['English', 'Kannada', 'Hindi'],
  availability_text TEXT NOT NULL DEFAULT 'Mon-Fri, 9:00 AM - 5:30 PM',
  bio TEXT DEFAULT '',
  photo_url TEXT DEFAULT '',
  clinic_name TEXT DEFAULT 'EngageAble Collaborative Center',
  accepting_clients BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. THERAPIST CONNECTIONS (Approval-gated & revocable access control)
CREATE TABLE IF NOT EXISTS public.therapist_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  therapist_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined', 'revoked')),
  request_message TEXT DEFAULT '',
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  responded_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  UNIQUE (child_id, therapist_id)
);

-- 5. PARENTAL CONSENTS & DATA SAFETY CONTROLS
CREATE TABLE IF NOT EXISTS public.parental_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  child_id UUID NOT NULL UNIQUE REFERENCES public.children(id) ON DELETE CASCADE,
  data_collection_consented BOOLEAN NOT NULL DEFAULT FALSE,
  media_storage_consented BOOLEAN NOT NULL DEFAULT FALSE,
  teletherapy_consented BOOLEAN NOT NULL DEFAULT FALSE,
  deletion_requested BOOLEAN NOT NULL DEFAULT FALSE,
  consented_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. HOME OBSERVATIONS (Parent-recorded behavioral updates shared with connected therapist)
CREATE TABLE IF NOT EXISTS public.home_observations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  therapist_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  observed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  mood TEXT NOT NULL DEFAULT 'calm',
  activities_performed TEXT DEFAULT '',
  eating_habits TEXT DEFAULT '',
  sleeping_habits TEXT DEFAULT '',
  communication_behavior TEXT DEFAULT '',
  social_interactions TEXT DEFAULT '',
  emotional_responses TEXT DEFAULT '',
  difficulties_experienced TEXT DEFAULT '',
  positive_improvements TEXT DEFAULT '',
  discomfort_situations TEXT DEFAULT '',
  additional_notes TEXT DEFAULT '',
  reviewed_by_therapist BOOLEAN NOT NULL DEFAULT FALSE,
  therapist_notes TEXT DEFAULT '',
  therapist_reply TEXT DEFAULT '',
  reviewed_at TIMESTAMPTZ,
  used_in_planning BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. OBSERVATION MEDIA (Private signed-URL paths only; never public)
CREATE TABLE IF NOT EXISTS public.observation_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  observation_id UUID NOT NULL REFERENCES public.home_observations(id) ON DELETE CASCADE,
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  media_type TEXT NOT NULL CHECK (media_type IN ('image', 'video', 'audio')),
  storage_bucket TEXT NOT NULL DEFAULT 'observation-media',
  storage_path TEXT NOT NULL,
  file_name TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. CONVERSATIONS & 9. MESSAGES (Real-time Parent <-> Therapist private chat)
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  therapist_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  last_message_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (parent_id, therapist_id, child_id)
);

CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message_type TEXT NOT NULL DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'video', 'audio')),
  body TEXT DEFAULT '',
  media_bucket TEXT DEFAULT 'message-media',
  media_path TEXT DEFAULT '',
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. APPOINTMENTS (Daily/Weekly/Monthly calendar + overlap check)
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  therapist_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  scheduled_start TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 45 CHECK (duration_minutes BETWEEN 10 AND 180),
  mode TEXT NOT NULL DEFAULT 'in_person' CHECK (mode IN ('in_person', 'online')),
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'confirmed', 'reschedule_requested', 'cancelled', 'completed')),
  objectives TEXT DEFAULT '',
  reschedule_note TEXT DEFAULT '',
  meeting_room_code TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. SESSION PLANS & 12. SESSION PLAN ACTIVITIES (AI-assisted + Therapist editable)
CREATE TABLE IF NOT EXISTS public.session_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  therapist_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  objective TEXT NOT NULL,
  difficulty_level INTEGER NOT NULL DEFAULT 1 CHECK (difficulty_level BETWEEN 1 AND 3),
  sensory_break_notes TEXT DEFAULT '',
  home_practice_notes TEXT DEFAULT '',
  ai_generated BOOLEAN NOT NULL DEFAULT FALSE,
  ai_provider_label TEXT DEFAULT 'rule_based',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.session_plan_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES public.session_plans(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('emotion_recognition', 'interactive_story', 'picture_matching', 'routine_sequencing', 'communication_board', 'sensory_break', 'story_3d_video')),
  title TEXT NOT NULL,
  instructions TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 5,
  visual_materials TEXT DEFAULT '',
  communication_support TEXT DEFAULT '',
  difficulty_level INTEGER NOT NULL DEFAULT 1 CHECK (difficulty_level BETWEEN 1 AND 3),
  config_json JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- 13. THERAPY SESSIONS (Synchronized live room state)
CREATE TABLE IF NOT EXISTS public.therapy_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  therapist_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_id UUID REFERENCES public.session_plans(id) ON DELETE SET NULL,
  appointment_id UUID REFERENCES public.appointments(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('idle', 'active', 'paused', 'sensory_break', 'ended')),
  current_activity_index INTEGER NOT NULL DEFAULT 0,
  current_activity_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  difficulty_level INTEGER NOT NULL DEFAULT 1 CHECK (difficulty_level BETWEEN 1 AND 3),
  choice_count INTEGER NOT NULL DEFAULT 3 CHECK (choice_count IN (2, 3)),
  audio_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  animations_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  companion_avatar TEXT NOT NULL DEFAULT 'elephant',
  therapist_notes TEXT DEFAULT '',
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ
);

-- 14. ACTIVITY RESPONSES
CREATE TABLE IF NOT EXISTS public.activity_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.therapy_sessions(id) ON DELETE CASCADE,
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  prompt_text TEXT NOT NULL,
  selected_response TEXT NOT NULL,
  is_expected BOOLEAN,
  response_time_ms INTEGER DEFAULT 0,
  hint_used BOOLEAN NOT NULL DEFAULT FALSE,
  difficulty_level INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. ENGAGEMENT EVENTS (Manual prompts kept strictly separate from automated hints)
CREATE TABLE IF NOT EXISTS public.engagement_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.therapy_sessions(id) ON DELETE CASCADE,
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('child', 'therapist', 'system')),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. SESSION METRICS (Stores both App-Assisted sessions & Traditional Baseline sessions)
CREATE TABLE IF NOT EXISTS public.session_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES public.therapy_sessions(id) ON DELETE CASCADE,
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  therapist_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  is_baseline BOOLEAN NOT NULL DEFAULT FALSE,
  is_simulated BOOLEAN NOT NULL DEFAULT FALSE,
  session_label TEXT DEFAULT 'Therapy Session',
  total_duration_sec INTEGER NOT NULL DEFAULT 0,
  sustained_engagement_sec INTEGER NOT NULL DEFAULT 0,
  longest_engagement_interval_sec INTEGER NOT NULL DEFAULT 0,
  manual_therapist_prompts INTEGER NOT NULL DEFAULT 0,
  automated_hints INTEGER NOT NULL DEFAULT 0,
  activities_completed INTEGER NOT NULL DEFAULT 0,
  avg_response_time_ms INTEGER NOT NULL DEFAULT 0,
  break_duration_sec INTEGER NOT NULL DEFAULT 0,
  therapist_observations TEXT DEFAULT '',
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. HOME ACTIVITIES & 18. HOME ACTIVITY SUBMISSIONS
CREATE TABLE IF NOT EXISTS public.home_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  therapist_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  instructions TEXT NOT NULL,
  expected_duration_min INTEGER NOT NULL DEFAULT 10,
  illustration_key TEXT NOT NULL DEFAULT 'emotion_cards',
  voice_prompt TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'assigned' CHECK (status IN ('assigned', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.home_activity_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  home_activity_id UUID NOT NULL REFERENCES public.home_activities(id) ON DELETE CASCADE,
  parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  completed BOOLEAN NOT NULL DEFAULT TRUE,
  parent_feedback TEXT DEFAULT '',
  media_path TEXT DEFAULT '',
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 19. PROGRESS REPORTS (Therapist approves before Parent views)
CREATE TABLE IF NOT EXISTS public.progress_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES public.therapy_sessions(id) ON DELETE SET NULL,
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  therapist_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  objective_summary TEXT DEFAULT '',
  activities_summary TEXT DEFAULT '',
  engagement_summary TEXT DEFAULT '',
  manual_prompts_count INTEGER NOT NULL DEFAULT 0,
  automated_hints_count INTEGER NOT NULL DEFAULT 0,
  breaks_taken INTEGER NOT NULL DEFAULT 0,
  therapist_notes TEXT DEFAULT '',
  home_recommendations TEXT DEFAULT '',
  next_session_recommendations TEXT DEFAULT '',
  approval_status TEXT NOT NULL DEFAULT 'draft' CHECK (approval_status IN ('draft', 'approved')),
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 20. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  link_path TEXT DEFAULT '/',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- INDEXES ON ALL FOREIGN KEYS & QUERIES
CREATE INDEX IF NOT EXISTS idx_children_parent ON public.children(parent_id);
CREATE INDEX IF NOT EXISTS idx_conn_lookup ON public.therapist_connections(child_id, therapist_id, status);
CREATE INDEX IF NOT EXISTS idx_conn_therapist ON public.therapist_connections(therapist_id, status);
CREATE INDEX IF NOT EXISTS idx_obs_child_date ON public.home_observations(child_id, observed_at DESC);
CREATE INDEX IF NOT EXISTS idx_obs_therapist ON public.home_observations(therapist_id, reviewed_by_therapist);
CREATE INDEX IF NOT EXISTS idx_obs_media_obs ON public.observation_media(observation_id);
CREATE INDEX IF NOT EXISTS idx_msg_conv ON public.messages(conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_appt_therapist_time ON public.appointments(therapist_id, scheduled_start);
CREATE INDEX IF NOT EXISTS idx_appt_parent ON public.appointments(parent_id, scheduled_start);
CREATE INDEX IF NOT EXISTS idx_plan_child ON public.session_plans(child_id);
CREATE INDEX IF NOT EXISTS idx_plan_act_plan ON public.session_plan_activities(plan_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_session_child ON public.therapy_sessions(child_id, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_resp_session ON public.activity_responses(session_id);
CREATE INDEX IF NOT EXISTS idx_eng_session ON public.engagement_events(session_id);
CREATE INDEX IF NOT EXISTS idx_metrics_child ON public.session_metrics(child_id, is_baseline, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_home_act_child ON public.home_activities(child_id);
CREATE INDEX IF NOT EXISTS idx_reports_child ON public.progress_reports(child_id, approval_status);
CREATE INDEX IF NOT EXISTS idx_notif_recip ON public.notifications(recipient_id, is_read, created_at DESC);

-- ENABLE RLS ON ALL 20 TABLES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.children ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.therapist_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.therapist_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parental_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.home_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.observation_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_plan_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.therapy_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.engagement_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.home_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.home_activity_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES (Strict ownership + approved connection check; zero auth.role() or user_metadata)
-- Profiles: users read own profile or connected users/therapist directory; update own without changing role
DROP POLICY IF EXISTS profiles_select ON public.profiles;
CREATE POLICY profiles_select ON public.profiles FOR SELECT TO authenticated USING (
  id = (SELECT auth.uid())
  OR role = 'therapist'
  OR EXISTS (
    SELECT 1 FROM public.therapist_connections tc
    WHERE (tc.parent_id = profiles.id AND tc.therapist_id = (SELECT auth.uid()) AND tc.status IN ('pending', 'approved'))
       OR (tc.therapist_id = profiles.id AND tc.parent_id = (SELECT auth.uid()))
  )
);
DROP POLICY IF EXISTS profiles_update_own ON public.profiles;
CREATE POLICY profiles_update_own ON public.profiles FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));

-- Therapist Profiles: readable by authenticated users for directory selection; writable by own therapist
DROP POLICY IF EXISTS therapist_profiles_select ON public.therapist_profiles;
CREATE POLICY therapist_profiles_select ON public.therapist_profiles FOR SELECT TO authenticated USING (TRUE);
DROP POLICY IF EXISTS therapist_profiles_manage ON public.therapist_profiles;
CREATE POLICY therapist_profiles_manage ON public.therapist_profiles FOR ALL TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));

-- Children: Parents access own children; Therapists ONLY access children with status='approved' connection
DROP POLICY IF EXISTS children_parent_all ON public.children;
CREATE POLICY children_parent_all ON public.children FOR ALL TO authenticated
  USING (parent_id = (SELECT auth.uid()))
  WITH CHECK (parent_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS children_therapist_approved_select ON public.children;
CREATE POLICY children_therapist_approved_select ON public.children FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.therapist_connections tc
    WHERE tc.child_id = children.id
      AND tc.therapist_id = (SELECT auth.uid())
      AND tc.status = 'approved'
  ));

-- Therapist Connections: Parent initiates/revokes own; Therapist accepts/declines assigned
DROP POLICY IF EXISTS conn_select ON public.therapist_connections;
CREATE POLICY conn_select ON public.therapist_connections FOR SELECT TO authenticated
  USING (parent_id = (SELECT auth.uid()) OR therapist_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS conn_parent_insert ON public.therapist_connections;
CREATE POLICY conn_parent_insert ON public.therapist_connections FOR INSERT TO authenticated
  WITH CHECK (parent_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS conn_update ON public.therapist_connections;
CREATE POLICY conn_update ON public.therapist_connections FOR UPDATE TO authenticated
  USING (parent_id = (SELECT auth.uid()) OR therapist_id = (SELECT auth.uid()))
  WITH CHECK (parent_id = (SELECT auth.uid()) OR therapist_id = (SELECT auth.uid()));

-- Parental Consents: Parent manages own; connected approved therapist may read status
DROP POLICY IF EXISTS consents_parent_all ON public.parental_consents;
CREATE POLICY consents_parent_all ON public.parental_consents FOR ALL TO authenticated
  USING (parent_id = (SELECT auth.uid()))
  WITH CHECK (parent_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS consents_therapist_read ON public.parental_consents;
CREATE POLICY consents_therapist_read ON public.parental_consents FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.therapist_connections tc
    WHERE tc.child_id = parental_consents.child_id AND tc.therapist_id = (SELECT auth.uid()) AND tc.status = 'approved'
  ));

-- Home Observations: Parent creates/reads own; Approved connected Therapist reads & adds clinical notes
DROP POLICY IF EXISTS obs_parent_all ON public.home_observations;
CREATE POLICY obs_parent_all ON public.home_observations FOR ALL TO authenticated
  USING (parent_id = (SELECT auth.uid()))
  WITH CHECK (parent_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS obs_therapist_select ON public.home_observations;
CREATE POLICY obs_therapist_select ON public.home_observations FOR SELECT TO authenticated
  USING (therapist_id = (SELECT auth.uid()) AND EXISTS (
    SELECT 1 FROM public.therapist_connections tc
    WHERE tc.child_id = home_observations.child_id AND tc.therapist_id = (SELECT auth.uid()) AND tc.status = 'approved'
  ));
DROP POLICY IF EXISTS obs_therapist_update ON public.home_observations;
CREATE POLICY obs_therapist_update ON public.home_observations FOR UPDATE TO authenticated
  USING (therapist_id = (SELECT auth.uid()) AND EXISTS (
    SELECT 1 FROM public.therapist_connections tc
    WHERE tc.child_id = home_observations.child_id AND tc.therapist_id = (SELECT auth.uid()) AND tc.status = 'approved'
  ))
  WITH CHECK (therapist_id = (SELECT auth.uid()));

-- Observation Media
DROP POLICY IF EXISTS obs_media_access ON public.observation_media;
CREATE POLICY obs_media_access ON public.observation_media FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.home_observations ho
    WHERE ho.id = observation_media.observation_id
      AND (ho.parent_id = (SELECT auth.uid()) OR (ho.therapist_id = (SELECT auth.uid()) AND EXISTS (
        SELECT 1 FROM public.therapist_connections tc
        WHERE tc.child_id = ho.child_id AND tc.therapist_id = (SELECT auth.uid()) AND tc.status = 'approved'
      )))
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.home_observations ho
    WHERE ho.id = observation_media.observation_id AND ho.parent_id = (SELECT auth.uid())
  ));

-- Conversations & Messages: Accessible only to participants
DROP POLICY IF EXISTS conv_participants ON public.conversations;
CREATE POLICY conv_participants ON public.conversations FOR ALL TO authenticated
  USING (parent_id = (SELECT auth.uid()) OR therapist_id = (SELECT auth.uid()))
  WITH CHECK (parent_id = (SELECT auth.uid()) OR therapist_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS msg_participants ON public.messages;
CREATE POLICY msg_participants ON public.messages FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.conversations c
    WHERE c.id = messages.conversation_id
      AND (c.parent_id = (SELECT auth.uid()) OR c.therapist_id = (SELECT auth.uid()))
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.conversations c
    WHERE c.id = messages.conversation_id
      AND (c.parent_id = (SELECT auth.uid()) OR c.therapist_id = (SELECT auth.uid()))
  ));

-- Appointments: Parent & connected Therapist can read & update status; Therapist manages scheduling
DROP POLICY IF EXISTS appt_access ON public.appointments;
CREATE POLICY appt_access ON public.appointments FOR ALL TO authenticated
  USING (parent_id = (SELECT auth.uid()) OR therapist_id = (SELECT auth.uid()))
  WITH CHECK (parent_id = (SELECT auth.uid()) OR therapist_id = (SELECT auth.uid()));

-- Session Plans & Plan Activities: Therapist manages for approved children; Parent can view approved plans
DROP POLICY IF EXISTS plans_access ON public.session_plans;
CREATE POLICY plans_access ON public.session_plans FOR ALL TO authenticated
  USING (
    therapist_id = (SELECT auth.uid())
    OR (status = 'approved' AND EXISTS (
      SELECT 1 FROM public.children ch WHERE ch.id = session_plans.child_id AND ch.parent_id = (SELECT auth.uid())
    ))
  )
  WITH CHECK (therapist_id = (SELECT auth.uid()) AND EXISTS (
    SELECT 1 FROM public.therapist_connections tc
    WHERE tc.child_id = session_plans.child_id AND tc.therapist_id = (SELECT auth.uid()) AND tc.status = 'approved'
  ));
DROP POLICY IF EXISTS plan_acts_access ON public.session_plan_activities;
CREATE POLICY plan_acts_access ON public.session_plan_activities FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.session_plans sp WHERE sp.id = session_plan_activities.plan_id AND sp.therapist_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.session_plans sp WHERE sp.id = session_plan_activities.plan_id AND sp.therapist_id = (SELECT auth.uid())));

-- Therapy Sessions, Responses, Engagement Events, Metrics
DROP POLICY IF EXISTS therapy_sess_access ON public.therapy_sessions;
CREATE POLICY therapy_sess_access ON public.therapy_sessions FOR ALL TO authenticated
  USING (
    therapist_id = (SELECT auth.uid())
    OR EXISTS (SELECT 1 FROM public.children ch WHERE ch.id = therapy_sessions.child_id AND ch.parent_id = (SELECT auth.uid()))
  )
  WITH CHECK (
    therapist_id = (SELECT auth.uid())
    OR EXISTS (SELECT 1 FROM public.children ch WHERE ch.id = therapy_sessions.child_id AND ch.parent_id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS act_resp_access ON public.activity_responses;
CREATE POLICY act_resp_access ON public.activity_responses FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.therapy_sessions ts
    WHERE ts.id = activity_responses.session_id
      AND (ts.therapist_id = (SELECT auth.uid()) OR EXISTS (SELECT 1 FROM public.children ch WHERE ch.id = ts.child_id AND ch.parent_id = (SELECT auth.uid())))
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.therapy_sessions ts
    WHERE ts.id = activity_responses.session_id
      AND (ts.therapist_id = (SELECT auth.uid()) OR EXISTS (SELECT 1 FROM public.children ch WHERE ch.id = ts.child_id AND ch.parent_id = (SELECT auth.uid())))
  ));

DROP POLICY IF EXISTS eng_events_access ON public.engagement_events;
CREATE POLICY eng_events_access ON public.engagement_events FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.therapy_sessions ts
    WHERE ts.id = engagement_events.session_id
      AND (ts.therapist_id = (SELECT auth.uid()) OR EXISTS (SELECT 1 FROM public.children ch WHERE ch.id = ts.child_id AND ch.parent_id = (SELECT auth.uid())))
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.therapy_sessions ts
    WHERE ts.id = engagement_events.session_id
      AND (ts.therapist_id = (SELECT auth.uid()) OR EXISTS (SELECT 1 FROM public.children ch WHERE ch.id = ts.child_id AND ch.parent_id = (SELECT auth.uid())))
  ));

DROP POLICY IF EXISTS metrics_access ON public.session_metrics;
CREATE POLICY metrics_access ON public.session_metrics FOR ALL TO authenticated
  USING (
    therapist_id = (SELECT auth.uid())
    OR EXISTS (SELECT 1 FROM public.children ch WHERE ch.id = session_metrics.child_id AND ch.parent_id = (SELECT auth.uid()))
  )
  WITH CHECK (therapist_id = (SELECT auth.uid()));

-- Home Activities & Submissions
DROP POLICY IF EXISTS home_act_access ON public.home_activities;
CREATE POLICY home_act_access ON public.home_activities FOR ALL TO authenticated
  USING (
    therapist_id = (SELECT auth.uid())
    OR EXISTS (SELECT 1 FROM public.children ch WHERE ch.id = home_activities.child_id AND ch.parent_id = (SELECT auth.uid()))
  )
  WITH CHECK (
    therapist_id = (SELECT auth.uid())
    OR EXISTS (SELECT 1 FROM public.children ch WHERE ch.id = home_activities.child_id AND ch.parent_id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS home_sub_access ON public.home_activity_submissions;
CREATE POLICY home_sub_access ON public.home_activity_submissions FOR ALL TO authenticated
  USING (
    parent_id = (SELECT auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.therapist_connections tc
      WHERE tc.child_id = home_activity_submissions.child_id AND tc.therapist_id = (SELECT auth.uid()) AND tc.status = 'approved'
    )
  )
  WITH CHECK (parent_id = (SELECT auth.uid()));

-- Progress Reports: Therapist owns draft/approval; Parent ONLY views approval_status = 'approved'
DROP POLICY IF EXISTS reports_therapist_all ON public.progress_reports;
CREATE POLICY reports_therapist_all ON public.progress_reports FOR ALL TO authenticated
  USING (therapist_id = (SELECT auth.uid()))
  WITH CHECK (therapist_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS reports_parent_approved ON public.progress_reports;
CREATE POLICY reports_parent_approved ON public.progress_reports FOR SELECT TO authenticated
  USING (parent_id = (SELECT auth.uid()) AND approval_status = 'approved');

-- Notifications: Recipient reads/updates own; connected pair can notify each other
DROP POLICY IF EXISTS notif_own ON public.notifications;
CREATE POLICY notif_own_select ON public.notifications FOR SELECT TO authenticated
  USING (recipient_id = (SELECT auth.uid()));
CREATE POLICY notif_own_update ON public.notifications FOR UPDATE TO authenticated
  USING (recipient_id = (SELECT auth.uid()))
  WITH CHECK (recipient_id = (SELECT auth.uid()));
CREATE POLICY notif_pair_insert ON public.notifications FOR INSERT TO authenticated
  WITH CHECK (
    recipient_id = (SELECT auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.therapist_connections tc
      WHERE (tc.parent_id = (SELECT auth.uid()) AND tc.therapist_id = recipient_id)
         OR (tc.therapist_id = (SELECT auth.uid()) AND tc.parent_id = recipient_id)
    )
  );

-- PRIVATE STORAGE BUCKETS (Signed URLs required; never public)
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('observation-media', 'observation-media', FALSE),
  ('child-avatars', 'child-avatars', FALSE),
  ('session-reports', 'session-reports', FALSE),
  ('message-media', 'message-media', FALSE)
ON CONFLICT (id) DO UPDATE SET public = FALSE;

DROP POLICY IF EXISTS storage_private_select ON storage.objects;
CREATE POLICY storage_private_select ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id IN ('observation-media', 'child-avatars', 'session-reports', 'message-media')
    AND (
      owner = (SELECT auth.uid())
      OR EXISTS (
        SELECT 1 FROM public.therapist_connections tc
        WHERE tc.therapist_id = (SELECT auth.uid())
          AND tc.status = 'approved'
          AND tc.child_id::text = split_part(name, '/', 1)
      )
      OR EXISTS (
        SELECT 1 FROM public.children ch
        WHERE ch.parent_id = (SELECT auth.uid())
          AND ch.id::text = split_part(name, '/', 1)
      )
    )
  );

DROP POLICY IF EXISTS storage_private_insert ON storage.objects;
CREATE POLICY storage_private_insert ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id IN ('observation-media', 'child-avatars', 'session-reports', 'message-media')
    AND (
      EXISTS (SELECT 1 FROM public.children ch WHERE ch.parent_id = (SELECT auth.uid()) AND ch.id::text = split_part(name, '/', 1))
      OR EXISTS (SELECT 1 FROM public.therapist_connections tc WHERE tc.therapist_id = (SELECT auth.uid()) AND tc.status = 'approved' AND tc.child_id::text = split_part(name, '/', 1))
    )
  );

DROP POLICY IF EXISTS storage_private_update ON storage.objects;
CREATE POLICY storage_private_update ON storage.objects FOR UPDATE TO authenticated
  USING (owner = (SELECT auth.uid()))
  WITH CHECK (owner = (SELECT auth.uid()));

-- ENABLE REALTIME ON COLLABORATIVE TABLES
DO $$
DECLARE
  tbl TEXT;
  tbls TEXT[] := ARRAY[
    'therapist_connections',
    'home_observations',
    'messages',
    'appointments',
    'therapy_sessions',
    'engagement_events',
    'progress_reports',
    'notifications'
  ];
BEGIN
  FOREACH tbl IN ARRAY tbls LOOP
    BEGIN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', tbl);
    EXCEPTION WHEN duplicate_object THEN
      NULL;
    END;
  END LOOP;
END $$;
