export type UserRole = 'parent' | 'therapist';

export type CompanionAvatar = 'elephant' | 'rabbit' | 'panda' | 'teddy';

export type LangCode = 'en' | 'kn' | 'hi';

export type CollabActivityType =
  | 'emotion_recognition'
  | 'interactive_story'
  | 'picture_matching'
  | 'routine_sequencing'
  | 'communication_board'
  | 'sensory_break'
  | 'story_3d_video';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  preferred_language: LangCode;
  avatar_url?: string;
  is_demo?: boolean;
}

export interface ChildProfile {
  id: string;
  parent_id: string;
  first_name: string;
  age_years: number;
  avatar_storage_path?: string;
  avatar_signed_url?: string;
  preferred_language: LangCode;
  favorite_characters: string[];
  favorite_animals: string[];
  favorite_activities: string[];
  communication_preferences: string;
  sensory_preferences: string;
  known_triggers: string;
  learning_difficulties: string;
  additional_notes: string;
  companion_avatar: CompanionAvatar;
  updated_at?: string;
}

export interface ParentalConsent {
  id: string;
  parent_id: string;
  child_id: string;
  data_collection_consented: boolean;
  media_storage_consented: boolean;
  teletherapy_consented: boolean;
  deletion_requested: boolean;
  consented_at?: string;
}

export interface TherapistDirectoryItem {
  id: string;
  full_name: string;
  email: string;
  specialization: string;
  qualifications: string;
  experience_years: number;
  languages_spoken: string[];
  availability_text: string;
  bio: string;
  photo_url?: string;
  clinic_name: string;
  accepting_clients: boolean;
}

export interface TherapistConnection {
  id: string;
  parent_id: string;
  child_id: string;
  therapist_id: string;
  status: 'pending' | 'approved' | 'declined' | 'revoked';
  request_message?: string;
  requested_at: string;
  responded_at?: string;
  revoked_at?: string;
}

export interface ObservationMedia {
  id: string;
  observation_id: string;
  child_id: string;
  media_type: 'image' | 'video' | 'audio';
  storage_bucket: string;
  storage_path: string;
  signed_url?: string;
  file_name: string;
}

export interface HomeObservation {
  id: string;
  child_id: string;
  parent_id: string;
  therapist_id: string;
  observed_at: string;
  mood: string;
  activities_performed: string;
  eating_habits: string;
  sleeping_habits: string;
  communication_behavior: string;
  social_interactions: string;
  emotional_responses: string;
  difficulties_experienced: string;
  positive_improvements: string;
  discomfort_situations: string;
  additional_notes: string;
  reviewed_by_therapist: boolean;
  therapist_notes: string;
  therapist_reply: string;
  reviewed_at?: string;
  used_in_planning: boolean;
  media: ObservationMedia[];
  created_at: string;
}

export interface Conversation {
  id: string;
  parent_id: string;
  therapist_id: string;
  child_id: string;
  last_message_at: string;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_role: UserRole;
  message_type: 'text' | 'image' | 'video' | 'audio';
  body: string;
  media_bucket?: string;
  media_path?: string;
  signed_url?: string;
  read_at?: string | null;
  created_at: string;
}

export interface Appointment {
  id: string;
  child_id: string;
  parent_id: string;
  therapist_id: string;
  scheduled_start: string;
  duration_minutes: number;
  mode: 'in_person' | 'online';
  status: 'scheduled' | 'confirmed' | 'reschedule_requested' | 'cancelled' | 'completed';
  objectives: string;
  reschedule_note?: string;
  meeting_room_code?: string;
}

export interface SessionPlanActivity {
  id: string;
  plan_id: string;
  sort_order: number;
  activity_type: CollabActivityType;
  title: string;
  instructions: string;
  duration_minutes: number;
  visual_materials: string;
  communication_support: string;
  difficulty_level: 1 | 2 | 3;
  config_json?: Record<string, any>;
}

export interface SessionPlan {
  id: string;
  child_id: string;
  therapist_id: string;
  title: string;
  objective: string;
  difficulty_level: 1 | 2 | 3;
  sensory_break_notes: string;
  home_practice_notes: string;
  ai_generated: boolean;
  ai_provider_label: string;
  status: 'draft' | 'approved';
  activities: SessionPlanActivity[];
  created_at: string;
}

export interface AdaptiveThresholds {
  inactivityHintSeconds: number;
  consecutiveDifficultiesForSimplify: number;
  enableAutoHint: boolean;
  enableChoiceReduction: boolean;
  prioritizeEnjoyedThemes: boolean;
}

export interface TherapySessionState {
  id: string;
  child_id: string;
  therapist_id: string;
  plan_id?: string;
  appointment_id?: string;
  status: 'idle' | 'active' | 'paused' | 'sensory_break' | 'ended';
  current_activity_index: number;
  activities: SessionPlanActivity[];
  difficulty_level: 1 | 2 | 3;
  choice_count: 2 | 3;
  audio_enabled: boolean;
  animations_enabled: boolean;
  text_size: 'normal' | 'large' | 'xlarge';
  voice_speed: number;
  audio_volume: number;
  response_wait_sec: number;
  companion_avatar: CompanionAvatar;
  language: LangCode;
  manual_therapist_prompts: number;
  automated_hints: number;
  breaks_taken: number;
  break_seconds: number;
  elapsed_seconds: number;
  sustained_engagement_seconds: number;
  longest_engagement_streak_sec: number;
  current_streak_sec: number;
  consecutive_difficulties: number;
  hint_banner?: string | null;
  last_adaptation_reason: string;
  therapist_notes: string;
  started_at?: string;
  ended_at?: string;
}

export interface ActivityResponseRecord {
  id: string;
  session_id: string;
  child_id: string;
  activity_type: CollabActivityType;
  prompt_text: string;
  selected_response: string;
  is_expected?: boolean;
  response_time_ms: number;
  hint_used: boolean;
  difficulty_level: number;
  created_at: string;
}

export interface EngagementEventRecord {
  id: string;
  session_id: string;
  child_id: string;
  event_type: string;
  source: 'child' | 'therapist' | 'system';
  label: string;
  created_at: string;
}

export interface SessionMetricsRecord {
  id: string;
  session_id?: string;
  child_id: string;
  therapist_id: string;
  is_baseline: boolean;
  is_simulated: boolean;
  session_label: string;
  total_duration_sec: number;
  sustained_engagement_sec: number;
  longest_engagement_interval_sec: number;
  manual_therapist_prompts: number;
  automated_hints: number;
  activities_completed: number;
  avg_response_time_ms: number;
  break_duration_sec: number;
  therapist_observations: string;
  recorded_at: string;
}

export interface HomeActivity {
  id: string;
  child_id: string;
  therapist_id: string;
  title: string;
  instructions: string;
  expected_duration_min: number;
  illustration_key: string;
  voice_prompt: string;
  status: 'assigned' | 'completed';
  submission?: {
    completed: boolean;
    parent_feedback: string;
    media_url?: string;
    submitted_at: string;
  };
  created_at: string;
}

export interface ProgressReport {
  id: string;
  session_id?: string;
  child_id: string;
  therapist_id: string;
  parent_id: string;
  title: string;
  objective_summary: string;
  activities_summary: string;
  engagement_summary: string;
  manual_prompts_count: number;
  automated_hints_count: number;
  breaks_taken: number;
  therapist_notes: string;
  home_recommendations: string;
  next_session_recommendations: string;
  approval_status: 'draft' | 'approved';
  approved_at?: string;
  created_at: string;
}

export interface AppNotification {
  id: string;
  recipient_id: string;
  event_type:
    | 'connection_request'
    | 'connection_accepted'
    | 'observation'
    | 'message'
    | 'appointment'
    | 'reschedule'
    | 'home_activity'
    | 'report';
  title: string;
  body: string;
  link_path: string;
  is_read: boolean;
  created_at: string;
}
