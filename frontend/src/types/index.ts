export type LanguageCode = 'en' | 'kn' | 'hi' | 'ta';

export type ActivityType =
  | 'emotion_explorer'
  | 'social_story'
  | 'memory_match'
  | 'drag_drop'
  | 'routine_sequencing'
  | 'voice_conversation'
  | 'object_recognition'
  | 'picture_communication'
  | 'virtual_social_scenario'
  | 'therapist_real_world';

export type OutcomeCategory =
  | 'independent_correct'
  | 'assisted_correct'
  | 'incorrect'
  | 'uncertain'
  | 'skipped'
  | 'break_requested'
  | 'stop_requested'
  | 'not_measurable'
  | 'completed_unverified';

export interface Therapist {
  id: string;
  email: string;
  name: string;
  role: string;
  clinic_name: string;
  is_demo: boolean;
}

export interface ChildProfile {
  id: string;
  participant_id: string;
  display_name: string;
  age_range: string;
  preferred_language: LanguageCode;
  communication_method: string;
  interests: string[];
  favourite_animals: string[];
  favourite_colours: string[];
  favourite_objects: string[];
  favourite_activities: string[];
  reading_preferences: Record<string, any>;
  audio_preferences: Record<string, any>;
  sensory_preferences: Record<string, any>;
  accessibility_requirements: Record<string, any>;
  learning_objectives: string[];
  min_difficulty: number;
  max_difficulty: number;
  guardian_consent_status: string;
  therapist_notes: string;
  is_simulated: boolean;
  created_at: string;
  updated_at: string;
}

export interface AnswerOption {
  id: string;
  label: string;
  assetId: string;
  color?: string | null;
  description?: string | null;
  storyOutcome?: string | null;
}

export interface NextQuestionPayload {
  questionId: string;
  objectiveId: string;
  skillId: string;
  activityType: ActivityType;
  questionText: string;
  spokenInstruction: string;
  difficulty: number;
  answerOptions: AnswerOption[];
  correctAnswer: string;
  acceptableAnswers: string[];
  illustrationAssetId: string;
  hint: string;
  explanation: string;
  assistanceLevel: number;
  adaptationStrategy: string;
  educationalRationale: string;
  intendedSkillObservation: string;
  evidenceReferences: string[];
  uncertaintyLevel: 'low' | 'moderate' | 'high';
  presentationFormat: string;
  themeTag: string;
  activityData: Record<string, any>;
  generationSource: 'grok_ai' | 'gemini_ai' | 'offline_adaptive' | 'simulated_replay';
  fallbackUsed: boolean;
  fallbackReason?: string | null;
  hypothesisTested?: string | null;
}

export interface SessionPlan {
  id: string;
  child_id: string;
  therapist_id: string;
  title: string;
  natural_language_goal: string;
  primary_objective_id: string;
  secondary_objective_ids: string[];
  duration_minutes: number;
  num_activities: number;
  starting_difficulty: number;
  max_difficulty: number;
  teaching_language: LanguageCode;
  communication_methods: string[];
  permitted_question_types: ActivityType[];
  permitted_assistance_methods: string[];
  child_interests: string[];
  processing_time_seconds: number;
  break_interval_questions: number;
  animation_enabled: boolean;
  audio_enabled: boolean;
  mascot_enabled: boolean;
  rewards_enabled: boolean;
  adaptive_thresholds: Record<string, number>;
  planned_steps: Array<Record<string, any>>;
  status: 'draft' | 'approved' | 'template';
  ai_generation_source: string;
  is_template: boolean;
  created_at: string;
}

export interface TherapySession {
  id: string;
  session_plan_id?: string | null;
  child_id: string;
  participant_id: string;
  therapist_id: string;
  mode: 'grok' | 'gemini' | 'offline_adaptive' | 'simulated_replay';
  status: 'planned' | 'active' | 'paused' | 'break' | 'completed' | 'stopped';
  active_objective_id: string;
  current_question_index: number;
  current_difficulty: number;
  current_assistance_level: number;
  current_question?: NextQuestionPayload | null;
  audio_enabled: boolean;
  mascot_enabled: boolean;
  rewards_enabled: boolean;
  teaching_language: LanguageCode;
  break_count: number;
  confirmed_human_prompts: number;
  stop_reason?: string | null;
  is_simulated: boolean;
  started_at: string;
  ended_at?: string | null;
  duration_seconds: number;
}

export interface LearningReward {
  id: string;
  reward_type: 'flower' | 'tree' | 'butterfly' | 'sticker';
  asset_id: string;
  message: string;
  earned_for: string;
}

export interface AccessibilityConfig {
  id: string;
  high_contrast: boolean;
  large_targets: boolean;
  reduced_motion: boolean;
  sound_effects: boolean;
  voice_speed: number;
  text_size: 'standard' | 'large' | 'xl';
  simple_language: boolean;
  processing_time_seconds: number;
  input_mode: string;
  mascot_enabled: boolean;
  rewards_enabled: boolean;
  dark_mode: boolean;
}

export interface AIStatus {
  active_provider: 'grok' | 'gemini' | 'offline';
  ai_enabled: boolean;
  grok_configured: boolean;
  grok_model: string;
  gemini_configured: boolean;
  gemini_model: string;
  offline_fallback_ready: boolean;
  strict_objective_lock: boolean;
  default_thresholds: Record<string, number>;
}
