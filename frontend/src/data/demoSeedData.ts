import type {
  Appointment,
  AppNotification,
  ChatMessage,
  ChildProfile,
  Conversation,
  HomeActivity,
  HomeObservation,
  ParentalConsent,
  ProgressReport,
  SessionMetricsRecord,
  SessionPlan,
  TherapistConnection,
  TherapistDirectoryItem,
  UserProfile,
} from '../types/collab';

export const DEMO_PARENT_PROFILE: UserProfile = {
  id: 'demo-parent-priya',
  email: 'priya.parent@engageable.demo',
  full_name: 'Priya Sharma (Demo Parent)',
  role: 'parent',
  phone: '+91 98450 00101',
  preferred_language: 'en',
  is_demo: true,
};

export const DEMO_THERAPIST_PROFILE: UserProfile = {
  id: 'demo-therapist-ananya',
  email: 'dr.ananya@engageable.demo',
  full_name: 'Dr. Ananya Rao (Demo Therapist)',
  role: 'therapist',
  phone: '+91 98450 00202',
  preferred_language: 'en',
  is_demo: true,
};

export const DEMO_THERAPISTS: TherapistDirectoryItem[] = [
  {
    id: 'demo-therapist-ananya',
    full_name: 'Dr. Ananya Rao',
    email: 'dr.ananya@engageable.demo',
    specialization: 'Early Childhood Behavioral & Play Therapy (Ages 3–8)',
    qualifications: 'Ph.D. Developmental Psychology, RCI Registered',
    experience_years: 9,
    languages_spoken: ['English', 'Kannada', 'Hindi'],
    availability_text: 'Mon–Fri, 9:30 AM – 5:30 PM',
    bio: 'Specializes in interest-led visual storytelling, AAC communication boards, and calm prompt-fading routines for young children.',
    clinic_name: 'Bengaluru BrightSteps Support Clinic',
    accepting_clients: true,
  },
  {
    id: 'demo-therapist-arjun',
    full_name: 'Arjun Menon, M.Sc.',
    email: 'arjun.therapist@engageable.demo',
    specialization: 'Speech, Social Turn-Taking & Sensory Support (Ages 4–10)',
    qualifications: 'M.Sc. Applied Behavioral Support & SLP',
    experience_years: 6,
    languages_spoken: ['English', 'Hindi'],
    availability_text: 'Tue–Sat, 10:00 AM – 6:00 PM',
    bio: 'Focuses on playful animal-themed turn-taking games, gentle routine sequencing, and collaborative parent home coaching.',
    clinic_name: 'Lotus Early Intervention Studio',
    accepting_clients: true,
  },
];

export const DEMO_CHILDREN: ChildProfile[] = [
  {
    id: 'demo-child-aarav',
    parent_id: 'demo-parent-priya',
    first_name: 'Aarav',
    age_years: 5,
    preferred_language: 'en',
    favorite_characters: ['Ellie Elephant', 'Chhota Train'],
    favorite_animals: ['Elephants', 'Puppies', 'Pandas'],
    favorite_activities: ['Interactive Stories', 'Picture Matching', 'Train Puzzles'],
    communication_preferences: 'Visual picture cards paired with slow, warm spoken voice',
    sensory_preferences: 'Soft pastel visuals, moderate sound volume, gentle sensory bubble breaks',
    known_triggers: 'Sudden loud buzzers or too many choices on screen at once',
    learning_difficulties: 'Sharing toys with peers during play and expressing frustration verbally',
    additional_notes: 'Responds joyfully when elephants or trains appear in activities (Simulated Profile).',
    companion_avatar: 'elephant',
    updated_at: new Date().toISOString(),
  },
];

export const DEMO_CONSENTS: ParentalConsent[] = [
  {
    id: 'demo-consent-1',
    parent_id: 'demo-parent-priya',
    child_id: 'demo-child-aarav',
    data_collection_consented: true,
    media_storage_consented: true,
    teletherapy_consented: true,
    deletion_requested: false,
    consented_at: new Date(Date.now() - 86_400_000 * 5).toISOString(),
  },
];

export const DEMO_CONNECTIONS: TherapistConnection[] = [
  {
    id: 'demo-conn-1',
    parent_id: 'demo-parent-priya',
    child_id: 'demo-child-aarav',
    therapist_id: 'demo-therapist-ananya',
    status: 'approved',
    request_message: 'Looking forward to collaborative emotional & turn-taking support for Aarav.',
    requested_at: new Date(Date.now() - 86_400_000 * 5).toISOString(),
    responded_at: new Date(Date.now() - 86_400_000 * 4).toISOString(),
  },
];

export const DEMO_OBSERVATIONS: HomeObservation[] = [
  {
    id: 'demo-obs-1',
    child_id: 'demo-child-aarav',
    parent_id: 'demo-parent-priya',
    therapist_id: 'demo-therapist-ananya',
    observed_at: new Date(Date.now() - 3_600_000 * 14).toISOString(),
    mood: 'happy',
    activities_performed: 'Played with toy elephant and picture animal cards for 12 minutes',
    eating_habits: 'Ate breakfast calmly after morning brushing routine',
    sleeping_habits: 'Slept 9.5 hours peacefully',
    communication_behavior: 'Pointed clearly to water bottle picture card when thirsty',
    social_interactions: 'Had difficulty sharing his favorite toy train with cousin at evening playtime',
    emotional_responses: 'Smiled brightly seeing elephants; grew frustrated when asked to share quickly',
    difficulties_experienced: 'Sharing toys and waiting for turn during fast group play',
    positive_improvements: 'Named happy face card independently without verbal prompt!',
    discomfort_situations: 'Loud mixer noise in kitchen triggered brief ear-covering',
    additional_notes: 'Responds very well when taking turns with animal characters first.',
    reviewed_by_therapist: false,
    therapist_notes: '',
    therapist_reply: '',
    used_in_planning: false,
    media: [],
    created_at: new Date(Date.now() - 3_600_000 * 14).toISOString(),
  },
];

export const DEMO_CONVERSATIONS: Conversation[] = [
  {
    id: 'demo-conv-1',
    parent_id: 'demo-parent-priya',
    therapist_id: 'demo-therapist-ananya',
    child_id: 'demo-child-aarav',
    last_message_at: new Date(Date.now() - 3_600_000 * 3).toISOString(),
  },
];

export const DEMO_MESSAGES: ChatMessage[] = [
  {
    id: 'demo-msg-1',
    conversation_id: 'demo-conv-1',
    sender_id: 'demo-therapist-ananya',
    sender_role: 'therapist',
    message_type: 'text',
    body: 'Hi Priya! I reviewed Aarav’s animal interest notes. Today we can try an elephant-themed sharing story and turn-taking match!',
    read_at: new Date(Date.now() - 3_600_000 * 2).toISOString(),
    created_at: new Date(Date.now() - 3_600_000 * 3).toISOString(),
  },
  {
    id: 'demo-msg-2',
    conversation_id: 'demo-conv-1',
    sender_id: 'demo-parent-priya',
    sender_role: 'parent',
    message_type: 'text',
    body: 'That sounds wonderful Dr. Ananya! He just finished his breakfast and loves Ellie Elephant.',
    created_at: new Date(Date.now() - 3_600_000 * 2).toISOString(),
  },
];

const tomorrowAt11 = new Date();
tomorrowAt11.setDate(tomorrowAt11.getDate() + 1);
tomorrowAt11.setHours(11, 0, 0, 0);

const twoDaysAgo = new Date(Date.now() - 86_400_000 * 2);

export const DEMO_APPOINTMENTS: Appointment[] = [
  {
    id: 'demo-appt-1',
    child_id: 'demo-child-aarav',
    parent_id: 'demo-parent-priya',
    therapist_id: 'demo-therapist-ananya',
    scheduled_start: tomorrowAt11.toISOString(),
    duration_minutes: 40,
    mode: 'online',
    status: 'scheduled',
    objectives: 'Practice emotion recognition and elephant-themed sharing turns',
    meeting_room_code: 'CARE-AARAV-101',
  },
  {
    id: 'demo-appt-0',
    child_id: 'demo-child-aarav',
    parent_id: 'demo-parent-priya',
    therapist_id: 'demo-therapist-ananya',
    scheduled_start: twoDaysAgo.toISOString(),
    duration_minutes: 35,
    mode: 'in_person',
    status: 'completed',
    objectives: 'Warm-up baseline engagement & picture communication board',
  },
];

export const DEMO_PLANS: SessionPlan[] = [
  {
    id: 'demo-plan-1',
    child_id: 'demo-child-aarav',
    therapist_id: 'demo-therapist-ananya',
    title: 'Elephant Sharing & Emotion Explorer Plan',
    objective: 'Support emotion identification (happy, sad, calm) and calm toy sharing with animal stories',
    difficulty_level: 1,
    sensory_break_notes: 'Offer Bubble Breath Break after 3 activities or immediately on request.',
    home_practice_notes: 'Practise passing one favorite toy elephant back and forth for 5 minutes after dinner.',
    ai_generated: true,
    ai_provider_label: 'rule_based_demo',
    status: 'approved',
    created_at: new Date(Date.now() - 3_600_000 * 10).toISOString(),
    activities: [
      {
        id: 'act-plan-1',
        plan_id: 'demo-plan-1',
        sort_order: 0,
        activity_type: 'emotion_recognition',
        title: 'Ellie Elephant Feelings Explorer',
        instructions: 'Listen to the gentle voice prompt and tap the matching feeling face.',
        duration_minutes: 5,
        visual_materials: 'Large illustrated emotion expression cards',
        communication_support: 'Voice narration + large touch cards',
        difficulty_level: 1,
      },
      {
        id: 'act-plan-2',
        plan_id: 'demo-plan-1',
        sort_order: 1,
        activity_type: 'interactive_story',
        title: 'Ellie & Pip Share the Toy Train',
        instructions: 'Help Ellie decide how to share the toy train kindly with friends.',
        duration_minutes: 6,
        visual_materials: 'Illustrated animal sharing story cards',
        communication_support: 'Branching choice buttons with gentle praise',
        difficulty_level: 1,
      },
      {
        id: 'act-plan-3',
        plan_id: 'demo-plan-1',
        sort_order: 2,
        activity_type: 'picture_matching',
        title: 'Friendly Animals & Shapes Match',
        instructions: 'Tap or drag matching friendly animals and cheerful shapes together.',
        duration_minutes: 5,
        visual_materials: 'High-contrast pastel picture pairs',
        communication_support: 'Tap or drag accessible input',
        difficulty_level: 1,
      },
      {
        id: 'act-plan-4',
        plan_id: 'demo-plan-1',
        sort_order: 3,
        activity_type: 'routine_sequencing',
        title: 'Morning Hand-Washing Steps',
        instructions: 'Put the 3 hand-washing picture cards in calm order.',
        duration_minutes: 5,
        visual_materials: 'Numbered routine picture tiles',
        communication_support: 'Spoken step labels',
        difficulty_level: 1,
      },
      {
        id: 'act-plan-5',
        plan_id: 'demo-plan-1',
        sort_order: 4,
        activity_type: 'communication_board',
        title: 'My Picture Voice Board',
        instructions: 'Tap a picture card like "I want water" or "I am happy" to speak aloud.',
        duration_minutes: 4,
        visual_materials: 'AAC picture buttons',
        communication_support: 'Instant Web Speech voice output + therapist alert',
        difficulty_level: 1,
      },
      {
        id: 'act-plan-6',
        plan_id: 'demo-plan-1',
        sort_order: 5,
        activity_type: 'sensory_break',
        title: 'Calm Floating Bubbles Break',
        instructions: 'Take slow breaths and gently pop pastel floating bubbles at your own pace.',
        duration_minutes: 3,
        visual_materials: 'Floating bubble canvas',
        communication_support: 'Low contrast calm visual & optional soft chime',
        difficulty_level: 1,
      },
    ],
  },
];

export const DEMO_METRICS: SessionMetricsRecord[] = [
  {
    id: 'demo-metric-base-1',
    child_id: 'demo-child-aarav',
    therapist_id: 'demo-therapist-ananya',
    is_baseline: true,
    is_simulated: true,
    session_label: 'Baseline: Traditional Flat Paper Flashcards (Simulated)',
    total_duration_sec: 1200,
    sustained_engagement_sec: 420,
    longest_engagement_interval_sec: 150,
    manual_therapist_prompts: 16,
    automated_hints: 0,
    activities_completed: 2,
    avg_response_time_ms: 9200,
    break_duration_sec: 180,
    therapist_observations: 'Simulated baseline: needed frequent verbal redirection between flat flashcards.',
    recorded_at: new Date(Date.now() - 86_400_000 * 6).toISOString(),
  },
  {
    id: 'demo-metric-app-1',
    child_id: 'demo-child-aarav',
    therapist_id: 'demo-therapist-ananya',
    is_baseline: false,
    is_simulated: true,
    session_label: 'App-Assisted Session #1: Animal Story & Matching (Simulated)',
    total_duration_sec: 1200,
    sustained_engagement_sec: 810,
    longest_engagement_interval_sec: 340,
    manual_therapist_prompts: 6,
    automated_hints: 4,
    activities_completed: 5,
    avg_response_time_ms: 5400,
    break_duration_sec: 90,
    therapist_observations: 'Simulated history: stayed interested much longer with Ellie Elephant visual cues.',
    recorded_at: new Date(Date.now() - 86_400_000 * 2).toISOString(),
  },
];

export const DEMO_HOME_ACTIVITIES: HomeActivity[] = [
  {
    id: 'demo-home-act-1',
    child_id: 'demo-child-aarav',
    therapist_id: 'demo-therapist-ananya',
    title: '5-Minute Animal Toy Sharing Turn Game',
    instructions: 'Sit comfortably with Aarav’s favorite animal toy. Roll or pass it calmly saying "My turn, Your turn" and celebrate gently.',
    expected_duration_min: 5,
    illustration_key: 'animal_sharing',
    voice_prompt: 'Take turns passing your animal friend slowly. Great job waiting and sharing!',
    status: 'assigned',
    created_at: new Date(Date.now() - 3_600_000 * 8).toISOString(),
  },
];

export const DEMO_REPORTS: ProgressReport[] = [
  {
    id: 'demo-rep-1',
    child_id: 'demo-child-aarav',
    therapist_id: 'demo-therapist-ananya',
    parent_id: 'demo-parent-priya',
    title: 'Session #1 Warm-Up Progress Summary (Simulated)',
    objective_summary: 'Identify happy and calm facial expressions using animal companion prompts.',
    activities_summary: 'Completed Emotion Recognition, Elephant Picture Matching, and Communication Board.',
    engagement_summary: 'Sustained engagement reached 13.5 minutes out of 20 minutes with gentle visual hints.',
    manual_prompts_count: 6,
    automated_hints_count: 4,
    breaks_taken: 1,
    therapist_notes: 'Aarav responded positively to slow pacing and elephant character prompts. Keep choices to 2 when introducing new concepts.',
    home_recommendations: 'Practise the 5-minute Animal Toy Sharing Turn Game and offer the Water picture card during snacks.',
    next_session_recommendations: 'Introduce 3-step Hand Washing routine sequencing and interactive sharing story.',
    approval_status: 'approved',
    approved_at: new Date(Date.now() - 86_400_000 * 2).toISOString(),
    created_at: new Date(Date.now() - 86_400_000 * 2).toISOString(),
  },
];

export const DEMO_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'demo-notif-1',
    recipient_id: 'demo-parent-priya',
    event_type: 'home_activity',
    title: 'New Home Activity Assigned',
    body: 'Dr. Ananya Rao shared "5-Minute Animal Toy Sharing Turn Game" for Aarav.',
    link_path: '/parent/activities',
    is_read: false,
    created_at: new Date(Date.now() - 3_600_000 * 8).toISOString(),
  },
  {
    id: 'demo-notif-2',
    recipient_id: 'demo-therapist-ananya',
    event_type: 'observation',
    title: 'New Parent Home Observation',
    body: 'Priya Sharma uploaded a home update for Aarav ("Mood: Happy • Shared elephant play").',
    link_path: '/therapist/observations',
    is_read: false,
    created_at: new Date(Date.now() - 3_600_000 * 14).toISOString(),
  },
];
