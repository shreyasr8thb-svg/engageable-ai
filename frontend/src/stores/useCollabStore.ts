import { create } from 'zustand';
import {
  DEMO_APPOINTMENTS,
  DEMO_CHILDREN,
  DEMO_CONNECTIONS,
  DEMO_CONSENTS,
  DEMO_CONVERSATIONS,
  DEMO_HOME_ACTIVITIES,
  DEMO_MESSAGES,
  DEMO_METRICS,
  DEMO_NOTIFICATIONS,
  DEMO_OBSERVATIONS,
  DEMO_PARENT_PROFILE,
  DEMO_PLANS,
  DEMO_REPORTS,
  DEMO_THERAPIST_PROFILE,
  DEMO_THERAPISTS,
} from '../data/demoSeedData';
import {
  DEFAULT_ADAPTIVE_THRESHOLDS,
  evaluateAdaptiveResponse,
} from '../engine/adaptiveEngine';
import { firebaseGoogleSignIn, firebaseTherapistLogout } from '../services/firebase';
import { getSupabaseClient, isSupabaseClientConfigured } from '../services/supabase';
import {
  createTherapyRoomRealtimeChannel,
  supabaseSignIn,
  supabaseSignOut,
  supabaseSignUpWithRole,
  uploadPrivateMedia,
} from '../services/supabaseCollab';
import type {
  ActivityResponseRecord,
  AdaptiveThresholds,
  Appointment,
  AppNotification,
  ChatMessage,
  ChildProfile,
  CollabActivityType,
  Conversation,
  EngagementEventRecord,
  HomeActivity,
  HomeObservation,
  LangCode,
  ObservationMedia,
  ParentalConsent,
  ProgressReport,
  SessionMetricsRecord,
  SessionPlan,
  SessionPlanActivity,
  TherapistConnection,
  TherapistDirectoryItem,
  TherapySessionState,
  UserProfile,
  UserRole,
} from '../types/collab';

const STORAGE_KEY = 'curex_collab_state_v2';
const SYNC_BC =
  typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('curex_collab_channel_v2') : null;

let roomChannel = createTherapyRoomRealtimeChannel('engageable_global_room', (event, payload) => {
  if (event === 'session_sync' && payload) {
    useCollabStore.getState()._applySync(payload);
  }
});

function uid(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function createInitialSessionState(): TherapySessionState {
  const plan = DEMO_PLANS[0];
  return {
    id: 'demo-session-live',
    child_id: DEMO_CHILDREN[0].id,
    therapist_id: DEMO_THERAPIST_PROFILE.id,
    plan_id: plan.id,
    status: 'idle',
    current_activity_index: 0,
    activities: plan.activities,
    difficulty_level: 1,
    choice_count: 3,
    audio_enabled: true,
    animations_enabled: true,
    text_size: 'large',
    voice_speed: 0.92,
    audio_volume: 0.9,
    response_wait_sec: 15,
    companion_avatar: 'elephant',
    language: 'en',
    manual_therapist_prompts: 0,
    automated_hints: 0,
    breaks_taken: 0,
    break_seconds: 0,
    elapsed_seconds: 0,
    sustained_engagement_seconds: 0,
    longest_engagement_streak_sec: 0,
    current_streak_sec: 0,
    consecutive_difficulties: 0,
    hint_banner: null,
    last_adaptation_reason: 'Ready to begin collaborative session.',
    therapist_notes: '',
  };
}

interface CollabPersistedSlice {
  children: ChildProfile[];
  therapists: TherapistDirectoryItem[];
  connections: TherapistConnection[];
  consents: ParentalConsent[];
  observations: HomeObservation[];
  conversations: Conversation[];
  messages: ChatMessage[];
  appointments: Appointment[];
  plans: SessionPlan[];
  homeActivities: HomeActivity[];
  metrics: SessionMetricsRecord[];
  reports: ProgressReport[];
  notifications: AppNotification[];
  liveSession: TherapySessionState;
  activityResponses: ActivityResponseRecord[];
  engagementEvents: EngagementEventRecord[];
  thresholds: AdaptiveThresholds;
}

function defaultPersistedSlice(): CollabPersistedSlice {
  return {
    children: DEMO_CHILDREN,
    therapists: DEMO_THERAPISTS,
    connections: DEMO_CONNECTIONS,
    consents: DEMO_CONSENTS,
    observations: DEMO_OBSERVATIONS,
    conversations: DEMO_CONVERSATIONS,
    messages: DEMO_MESSAGES,
    appointments: DEMO_APPOINTMENTS,
    plans: DEMO_PLANS,
    homeActivities: DEMO_HOME_ACTIVITIES,
    metrics: DEMO_METRICS,
    reports: DEMO_REPORTS,
    notifications: DEMO_NOTIFICATIONS,
    liveSession: createInitialSessionState(),
    activityResponses: [],
    engagementEvents: [],
    thresholds: DEFAULT_ADAPTIVE_THRESHOLDS,
  };
}

function loadPersisted(): CollabPersistedSlice {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const base = defaultPersistedSlice();
      return {
        ...base,
        ...parsed,
        children: Array.isArray(parsed.children) ? parsed.children : base.children,
        therapists: Array.isArray(parsed.therapists) ? parsed.therapists : base.therapists,
        connections: Array.isArray(parsed.connections) ? parsed.connections : base.connections,
        observations: Array.isArray(parsed.observations) ? parsed.observations : base.observations,
        conversations: Array.isArray(parsed.conversations) ? parsed.conversations : base.conversations,
        messages: Array.isArray(parsed.messages) ? parsed.messages : base.messages,
        appointments: Array.isArray(parsed.appointments) ? parsed.appointments : base.appointments,
        plans: Array.isArray(parsed.plans) ? parsed.plans : base.plans,
        homeActivities: Array.isArray(parsed.homeActivities) ? parsed.homeActivities : base.homeActivities,
        metrics: Array.isArray(parsed.metrics) ? parsed.metrics : base.metrics,
        reports: Array.isArray(parsed.reports) ? parsed.reports : base.reports,
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications : base.notifications,
        activityResponses: Array.isArray(parsed.activityResponses) ? parsed.activityResponses : [],
        engagementEvents: Array.isArray(parsed.engagementEvents) ? parsed.engagementEvents : [],
        liveSession:
          parsed.liveSession && Array.isArray(parsed.liveSession.activities)
            ? parsed.liveSession
            : base.liveSession,
        thresholds: parsed.thresholds || base.thresholds,
      };
    }
  } catch {
    // ignore corrupt cache
  }
  return defaultPersistedSlice();
}

function loadUserSession(): {
  currentUser: UserProfile | null;
  authSource: 'supabase' | 'firebase_google' | 'demo';
} {
  try {
    const raw = localStorage.getItem('curex_active_user_v2');
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { currentUser: null, authSource: 'demo' };
}

function broadcastDataSlice(state: CollabPersistedSlice) {
  const slice: CollabPersistedSlice = {
    children: state.children,
    therapists: state.therapists,
    connections: state.connections,
    consents: state.consents,
    observations: state.observations,
    conversations: state.conversations,
    messages: state.messages,
    appointments: state.appointments,
    plans: state.plans,
    homeActivities: state.homeActivities,
    metrics: state.metrics,
    reports: state.reports,
    notifications: state.notifications,
    liveSession: state.liveSession,
    activityResponses: state.activityResponses,
    engagementEvents: state.engagementEvents,
    thresholds: state.thresholds,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(slice));
  } catch {
    // ignore storage limits
  }
  try {
    SYNC_BC?.postMessage({ type: 'COLLAB_SYNC', payload: slice });
  } catch {
    // ignore
  }
  try {
    roomChannel?.send({ type: 'broadcast', event: 'session_sync', payload: { liveSession: slice.liveSession } });
  } catch {
    // ignore
  }
}

export interface CollabState extends CollabPersistedSlice {
  currentUser: UserProfile | null;
  authSource: 'supabase' | 'firebase_google' | 'demo';
  authLoading: boolean;
  authError: string | null;
  syncStatusLabel: string;
  plannerLoading: boolean;
  lastPlannerSource: string;

  // Auth actions
  restoreSession: () => Promise<void>;
  loginDemo: (role: UserRole) => void;
  loginWithSupabase: (email: string, password: string, expectedRole: UserRole) => Promise<void>;
  registerWithSupabase: (params: {
    email: string;
    password: string;
    fullName: string;
    role: UserRole;
    specialization?: string;
    clinicName?: string;
  }) => Promise<{ needsEmailConfirm: boolean }>;
  loginTherapistGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  resetDemoData: () => void;

  // Parent workflows
  saveChildProfile: (profile: Partial<ChildProfile> & { id?: string }) => Promise<ChildProfile>;
  uploadChildPhoto: (childId: string, file: File) => Promise<string>;
  updateParentalConsent: (childId: string, updates: Partial<ParentalConsent>) => Promise<void>;
  requestChildDeletion: (childId: string) => void;
  requestTherapistConnection: (childId: string, therapistId: string, message: string) => Promise<void>;
  revokeTherapistConnection: (connectionId: string) => Promise<void>;
  submitHomeObservation: (
    obs: Omit<
      HomeObservation,
      'id' | 'reviewed_by_therapist' | 'therapist_notes' | 'therapist_reply' | 'used_in_planning' | 'media' | 'created_at'
    >,
    files: File[]
  ) => Promise<void>;
  confirmAppointment: (apptId: string) => void;
  requestAppointmentReschedule: (apptId: string, note: string) => void;
  completeHomeActivity: (activityId: string, feedback: string, file?: File | null) => Promise<void>;

  // Shared messaging & notifications
  sendMessage: (
    conversationId: string,
    body: string,
    file?: File | null,
    msgType?: 'text' | 'image' | 'video' | 'audio'
  ) => Promise<void>;
  markConversationRead: (conversationId: string) => void;
  markNotificationRead: (notifId: string) => void;
  setLanguagePreference: (lang: LangCode) => void;

  // Therapist workflows
  respondConnectionRequest: (connectionId: string, status: 'approved' | 'declined') => Promise<void>;
  reviewHomeObservation: (
    obsId: string,
    notes: string,
    reply: string,
    usedInPlanning?: boolean
  ) => void;
  scheduleAppointment: (payload: {
    child_id: string;
    scheduled_start: string;
    duration_minutes: number;
    mode: 'in_person' | 'online';
    objectives: string;
  }) => { ok: boolean; error?: string };
  updateAppointmentStatus: (apptId: string, status: Appointment['status']) => void;
  generateSessionPlan: (params: {
    childId: string;
    objective: string;
    selectedObservationIds?: string[];
    difficultyLevel: 1 | 2 | 3;
  }) => Promise<SessionPlan>;
  updateSessionPlan: (plan: SessionPlan) => void;
  approveSessionPlan: (planId: string) => void;
  assignHomeActivity: (payload: {
    child_id: string;
    title: string;
    instructions: string;
    expected_duration_min: number;
    illustration_key: string;
    voice_prompt: string;
  }) => void;

  // Live Interactive Therapy Room
  startTherapySession: (childId: string, plan?: SessionPlan, appointmentId?: string) => void;
  updateLiveSession: (patch: Partial<TherapySessionState>, reason?: string) => void;
  stepSessionActivity: (direction: -1 | 1 | number) => void;
  tickSessionSecond: () => void;
  recordChildActivityResponse: (params: {
    activity_type: CollabActivityType;
    prompt_text: string;
    selected_response: string;
    is_expected?: boolean;
    response_time_ms: number;
    hint_used?: boolean;
  }) => void;
  recordManualTherapistPrompt: () => void;
  recordTherapistObservation: (label: string) => void;
  triggerSensoryBreak: (reason: string) => void;
  resumeFromSensoryBreak: () => void;
  endSessionAndGenerateDraftReport: () => ProgressReport;

  // Analytics & Reports
  recordBaselineMetrics: (payload: Omit<SessionMetricsRecord, 'id' | 'recorded_at' | 'therapist_id'>) => void;
  updateProgressReport: (reportId: string, patch: Partial<ProgressReport>) => void;
  approveProgressReport: (reportId: string) => void;
  updateThresholds: (patch: Partial<AdaptiveThresholds>) => void;

  _applySync: (slice: Partial<CollabPersistedSlice>) => void;
}

const initialSlice = loadPersisted();
const initialAuth = loadUserSession();

export const useCollabStore = create<CollabState>((set, get) => ({
  ...initialSlice,
  currentUser: initialAuth.currentUser,
  authSource: initialAuth.authSource,
  authLoading: false,
  authError: null,
  syncStatusLabel: isSupabaseClientConfigured() ? 'Supabase Connected + Local Demo Cache' : 'Local Demo Mode',
  plannerLoading: false,
  lastPlannerSource: 'rule_based_demo',

  async restoreSession() {
    const sb = getSupabaseClient();
    if (!sb) return;
    const { data } = await sb.auth.getSession();
    const u = data.session?.user;
    if (!u) return;

    const { data: profileRow } = await sb
      .from('profiles')
      .select('id, email, full_name, role, phone, preferred_language, avatar_url')
      .eq('id', u.id)
      .maybeSingle();

    if (profileRow) {
      const userObj = profileRow as UserProfile;
      localStorage.setItem('curex_active_user_v2', JSON.stringify({ currentUser: userObj, authSource: 'supabase' }));
      set({ currentUser: userObj, authSource: 'supabase' });
    }
  },

  loginDemo(role) {
    const profile = role === 'parent' ? DEMO_PARENT_PROFILE : DEMO_THERAPIST_PROFILE;
    localStorage.setItem('curex_active_user_v2', JSON.stringify({ currentUser: profile, authSource: 'demo' }));
    set({ currentUser: profile, authSource: 'demo', authError: null });
  },

  async loginWithSupabase(email, password, expectedRole) {
    set({ authLoading: true, authError: null });
    try {
      const user = await supabaseSignIn(email, password);
      if (user.role !== expectedRole) {
        await supabaseSignOut();
        throw new Error(
          `This account is registered as a ${user.role}. Please sign in via the ${user.role === 'parent' ? 'Parent' : 'Therapist'} Portal.`
        );
      }
      localStorage.setItem('curex_active_user_v2', JSON.stringify({ currentUser: user, authSource: 'supabase' }));
      set({ currentUser: user, authSource: 'supabase', authLoading: false });
    } catch (e: any) {
      set({ authError: e?.message || 'Sign in failed.', authLoading: false });
      throw e;
    }
  },

  async registerWithSupabase(params) {
    set({ authLoading: true, authError: null });
    try {
      const { user, needsEmailConfirm } = await supabaseSignUpWithRole(params);
      if (!needsEmailConfirm) {
        localStorage.setItem('curex_active_user_v2', JSON.stringify({ currentUser: user, authSource: 'supabase' }));
        set({ currentUser: user, authSource: 'supabase', authLoading: false });
      } else {
        set({ authLoading: false });
      }
      return { needsEmailConfirm };
    } catch (e: any) {
      set({ authError: e?.message || 'Registration failed.', authLoading: false });
      throw e;
    }
  },

  async loginTherapistGoogle() {
    set({ authLoading: true, authError: null });
    try {
      const gUser = await firebaseGoogleSignIn();
      const user: UserProfile = {
        id: DEMO_THERAPIST_PROFILE.id,
        email: gUser.email,
        full_name: `${gUser.name} (Google Therapist)`,
        role: 'therapist',
        preferred_language: 'en',
        avatar_url: gUser.photoUrl,
      };
      localStorage.setItem(
        'curex_active_user_v2',
        JSON.stringify({ currentUser: user, authSource: 'firebase_google' })
      );
      set({ currentUser: user, authSource: 'firebase_google', authLoading: false });
    } catch (e: any) {
      set({ authError: e?.message || 'Google Sign-In failed.', authLoading: false });
      throw e;
    }
  },

  async logout() {
    await supabaseSignOut().catch(() => {});
    await firebaseTherapistLogout().catch(() => {});
    localStorage.removeItem('curex_active_user_v2');
    set({ currentUser: null, authSource: 'demo', authError: null });
  },

  resetDemoData() {
    const fresh = defaultPersistedSlice();
    set((s) => {
      const next = { ...s, ...fresh };
      broadcastDataSlice(next);
      return next;
    });
  },

  async saveChildProfile(profile) {
    const s = get();
    const parentId = s.currentUser?.id || DEMO_PARENT_PROFILE.id;
    const existing = s.children.find((c) => c.id === profile.id);
    const savedChild: ChildProfile = existing
      ? { ...existing, ...profile, updated_at: new Date().toISOString() }
      : {
          id: profile.id || uid('child'),
          parent_id: parentId,
          first_name: profile.first_name || 'Child',
          age_years: profile.age_years || 5,
          preferred_language: profile.preferred_language || 'en',
          favorite_characters: profile.favorite_characters || [],
          favorite_animals: profile.favorite_animals || [],
          favorite_activities: profile.favorite_activities || [],
          communication_preferences: profile.communication_preferences || '',
          sensory_preferences: profile.sensory_preferences || '',
          known_triggers: profile.known_triggers || '',
          learning_difficulties: profile.learning_difficulties || '',
          additional_notes: profile.additional_notes || '',
          companion_avatar: profile.companion_avatar || 'elephant',
          updated_at: new Date().toISOString(),
        };

    const sb = getSupabaseClient();
    if (sb && s.authSource === 'supabase') {
      await sb.from('children').upsert({
        id: savedChild.id,
        parent_id: savedChild.parent_id,
        first_name: savedChild.first_name,
        age_years: savedChild.age_years,
        preferred_language: savedChild.preferred_language,
        favorite_characters: savedChild.favorite_characters,
        favorite_animals: savedChild.favorite_animals,
        favorite_activities: savedChild.favorite_activities,
        communication_preferences: savedChild.communication_preferences,
        sensory_preferences: savedChild.sensory_preferences,
        known_triggers: savedChild.known_triggers,
        learning_difficulties: savedChild.learning_difficulties,
        additional_notes: savedChild.additional_notes,
        companion_avatar: savedChild.companion_avatar,
      });
    }

    set((curr) => {
      const nextChildren = existing
        ? curr.children.map((c) => (c.id === savedChild.id ? savedChild : c))
        : [...curr.children, savedChild];
      const next = { ...curr, children: nextChildren };
      broadcastDataSlice(next);
      return next;
    });
    return savedChild;
  },

  async uploadChildPhoto(childId, file) {
    const uploaded = await uploadPrivateMedia({ bucket: 'child-avatars', childId, file });
    await get().saveChildProfile({
      id: childId,
      avatar_storage_path: uploaded.path,
      avatar_signed_url: uploaded.signedUrl,
    });
    return uploaded.signedUrl;
  },

  async updateParentalConsent(childId, updates) {
    const parentId = get().currentUser?.id || DEMO_PARENT_PROFILE.id;
    set((curr) => {
      const exists = curr.consents.find((c) => c.child_id === childId);
      const record: ParentalConsent = exists
        ? { ...exists, ...updates, consented_at: new Date().toISOString() }
        : {
            id: uid('consent'),
            parent_id: parentId,
            child_id: childId,
            data_collection_consented: true,
            media_storage_consented: true,
            teletherapy_consented: true,
            deletion_requested: false,
            ...updates,
            consented_at: new Date().toISOString(),
          };
      const nextConsents = exists
        ? curr.consents.map((c) => (c.child_id === childId ? record : c))
        : [...curr.consents, record];
      const next = { ...curr, consents: nextConsents };
      broadcastDataSlice(next);
      return next;
    });
  },

  requestChildDeletion(childId) {
    get().updateParentalConsent(childId, { deletion_requested: true });
  },

  async requestTherapistConnection(childId, therapistId, message) {
    const s = get();
    const parentId = s.currentUser?.id || DEMO_PARENT_PROFILE.id;
    const child = s.children.find((c) => c.id === childId);
    const conn: TherapistConnection = {
      id: uid('conn'),
      parent_id: parentId,
      child_id: childId,
      therapist_id: therapistId,
      status: 'pending',
      request_message: message,
      requested_at: new Date().toISOString(),
    };
    const notif: AppNotification = {
      id: uid('notif'),
      recipient_id: therapistId,
      event_type: 'connection_request',
      title: 'New Parent Connection Request',
      body: `${s.currentUser?.full_name || 'A parent'} requested connection for ${child?.first_name || 'their child'}.`,
      link_path: '/therapist/requests',
      is_read: false,
      created_at: new Date().toISOString(),
    };
    set((curr) => {
      const filtered = curr.connections.filter(
        (c) => !(c.child_id === childId && c.therapist_id === therapistId)
      );
      const next = {
        ...curr,
        connections: [conn, ...filtered],
        notifications: [notif, ...curr.notifications],
      };
      broadcastDataSlice(next);
      return next;
    });
  },

  async revokeTherapistConnection(connectionId) {
    set((curr) => {
      const nextConns = curr.connections.map((c) =>
        c.id === connectionId ? { ...c, status: 'revoked' as const, revoked_at: new Date().toISOString() } : c
      );
      const next = { ...curr, connections: nextConns };
      broadcastDataSlice(next);
      return next;
    });
  },

  async submitHomeObservation(obs, files) {
    const obsId = uid('obs');
    const media: ObservationMedia[] = [];
    for (const f of files) {
      const mediaType: ObservationMedia['media_type'] = f.type.startsWith('video')
        ? 'video'
        : f.type.startsWith('audio')
        ? 'audio'
        : 'image';
      const uploaded = await uploadPrivateMedia({
        bucket: 'observation-media',
        childId: obs.child_id,
        file: f,
      });
      media.push({
        id: uid('med'),
        observation_id: obsId,
        child_id: obs.child_id,
        media_type: mediaType,
        storage_bucket: 'observation-media',
        storage_path: uploaded.path,
        signed_url: uploaded.signedUrl,
        file_name: f.name,
      });
    }

    const fullObs: HomeObservation = {
      ...obs,
      id: obsId,
      reviewed_by_therapist: false,
      therapist_notes: '',
      therapist_reply: '',
      used_in_planning: false,
      media,
      created_at: new Date().toISOString(),
    };

    const child = get().children.find((c) => c.id === obs.child_id);
    const notif: AppNotification = {
      id: uid('notif'),
      recipient_id: obs.therapist_id,
      event_type: 'observation',
      title: 'New Home Observation Uploaded',
      body: `Home update for ${child?.first_name || 'child'} (Mood: ${obs.mood}) is ready for review.`,
      link_path: '/therapist/observations',
      is_read: false,
      created_at: new Date().toISOString(),
    };

    set((curr) => {
      const next = {
        ...curr,
        observations: [fullObs, ...curr.observations],
        notifications: [notif, ...curr.notifications],
      };
      broadcastDataSlice(next);
      return next;
    });
  },

  confirmAppointment(apptId) {
    set((curr) => {
      const target = curr.appointments.find((a) => a.id === apptId);
      const nextAppts = curr.appointments.map((a) =>
        a.id === apptId ? { ...a, status: 'confirmed' as const } : a
      );
      const notif: AppNotification[] = target
        ? [
            {
              id: uid('notif'),
              recipient_id: target.therapist_id,
              event_type: 'appointment',
              title: 'Parent Confirmed Appointment',
              body: `Appointment on ${target.scheduled_start.slice(0, 16).replace('T', ' ')} was confirmed by parent.`,
              link_path: '/therapist/calendar',
              is_read: false,
              created_at: new Date().toISOString(),
            },
          ]
        : [];
      const next = { ...curr, appointments: nextAppts, notifications: [...notif, ...curr.notifications] };
      broadcastDataSlice(next);
      return next;
    });
  },

  requestAppointmentReschedule(apptId, note) {
    set((curr) => {
      const target = curr.appointments.find((a) => a.id === apptId);
      const nextAppts = curr.appointments.map((a) =>
        a.id === apptId ? { ...a, status: 'reschedule_requested' as const, reschedule_note: note } : a
      );
      const notif: AppNotification[] = target
        ? [
            {
              id: uid('notif'),
              recipient_id: target.therapist_id,
              event_type: 'reschedule',
              title: 'Parent Requested Reschedule',
              body: note || 'Parent requested an alternate session time.',
              link_path: '/therapist/calendar',
              is_read: false,
              created_at: new Date().toISOString(),
            },
          ]
        : [];
      const next = { ...curr, appointments: nextAppts, notifications: [...notif, ...curr.notifications] };
      broadcastDataSlice(next);
      return next;
    });
  },

  async completeHomeActivity(activityId, feedback, file) {
    const act = get().homeActivities.find((a) => a.id === activityId);
    let mediaUrl: string | undefined;
    if (file && act) {
      const up = await uploadPrivateMedia({ bucket: 'observation-media', childId: act.child_id, file });
      mediaUrl = up.signedUrl;
    }
    set((curr) => {
      const nextActs = curr.homeActivities.map((a) =>
        a.id === activityId
          ? {
              ...a,
              status: 'completed' as const,
              submission: {
                completed: true,
                parent_feedback: feedback,
                media_url: mediaUrl,
                submitted_at: new Date().toISOString(),
              },
            }
          : a
      );
      const notif: AppNotification[] = act
        ? [
            {
              id: uid('notif'),
              recipient_id: act.therapist_id,
              event_type: 'home_activity',
              title: 'Home Activity Completed',
              body: `Parent completed "${act.title}" with feedback.`,
              link_path: '/therapist/observations',
              is_read: false,
              created_at: new Date().toISOString(),
            },
          ]
        : [];
      const next = { ...curr, homeActivities: nextActs, notifications: [...notif, ...curr.notifications] };
      broadcastDataSlice(next);
      return next;
    });
  },

  async sendMessage(conversationId, body, file, explicitType) {
    const s = get();
    const conv = s.conversations.find((c) => c.id === conversationId);
    const sender = s.currentUser || DEMO_PARENT_PROFILE;
    let mediaPath = '';
    let signedUrl = '';
    let messageType: ChatMessage['message_type'] = explicitType || 'text';

    if (file && conv) {
      messageType = file.type.startsWith('video')
        ? 'video'
        : file.type.startsWith('audio')
        ? 'audio'
        : 'image';
      const up = await uploadPrivateMedia({ bucket: 'message-media', childId: conv.child_id, file });
      mediaPath = up.path;
      signedUrl = up.signedUrl;
    }

    const msg: ChatMessage = {
      id: uid('msg'),
      conversation_id: conversationId,
      sender_id: sender.id,
      sender_role: sender.role,
      message_type: messageType,
      body,
      media_bucket: 'message-media',
      media_path: mediaPath,
      signed_url: signedUrl,
      created_at: new Date().toISOString(),
    };

    const recipientId = conv
      ? sender.role === 'parent'
        ? conv.therapist_id
        : conv.parent_id
      : '';
    const notif: AppNotification[] = recipientId
      ? [
          {
            id: uid('notif'),
            recipient_id: recipientId,
            event_type: 'message',
            title: `New message from ${sender.full_name}`,
            body: body || `Sent a ${messageType} attachment`,
            link_path: sender.role === 'parent' ? '/therapist/messages' : '/parent/messages',
            is_read: false,
            created_at: new Date().toISOString(),
          },
        ]
      : [];

    set((curr) => {
      const next = {
        ...curr,
        messages: [...curr.messages, msg],
        conversations: curr.conversations.map((c) =>
          c.id === conversationId ? { ...c, last_message_at: msg.created_at } : c
        ),
        notifications: [...notif, ...curr.notifications],
      };
      broadcastDataSlice(next);
      return next;
    });
  },

  markConversationRead(conversationId) {
    const userId = get().currentUser?.id;
    const now = new Date().toISOString();
    set((curr) => {
      let changed = false;
      const nextMessages = curr.messages.map((m) => {
        if (m.conversation_id === conversationId && m.sender_id !== userId && !m.read_at) {
          changed = true;
          return { ...m, read_at: now };
        }
        return m;
      });
      if (!changed) return curr;
      const next = { ...curr, messages: nextMessages };
      broadcastDataSlice(next);
      return next;
    });
  },

  markNotificationRead(notifId) {
    set((curr) => {
      const next = {
        ...curr,
        notifications: curr.notifications.map((n) => (n.id === notifId ? { ...n, is_read: true } : n)),
      };
      broadcastDataSlice(next);
      return next;
    });
  },

  setLanguagePreference(lang) {
    set((curr) => {
      const nextUser = curr.currentUser ? { ...curr.currentUser, preferred_language: lang } : null;
      const nextSession = { ...curr.liveSession, language: lang };
      const next = { ...curr, currentUser: nextUser, liveSession: nextSession };
      broadcastDataSlice(next);
      return next;
    });
  },

  async respondConnectionRequest(connectionId, status) {
    set((curr) => {
      const target = curr.connections.find((c) => c.id === connectionId);
      const nextConns = curr.connections.map((c) =>
        c.id === connectionId ? { ...c, status, responded_at: new Date().toISOString() } : c
      );
      let nextConvs = curr.conversations;
      if (
        status === 'approved' &&
        target &&
        !curr.conversations.some(
          (cv) => cv.child_id === target.child_id && cv.therapist_id === target.therapist_id
        )
      ) {
        nextConvs = [
          {
            id: uid('conv'),
            parent_id: target.parent_id,
            therapist_id: target.therapist_id,
            child_id: target.child_id,
            last_message_at: new Date().toISOString(),
          },
          ...curr.conversations,
        ];
      }
      const notif: AppNotification[] = target
        ? [
            {
              id: uid('notif'),
              recipient_id: target.parent_id,
              event_type: 'connection_accepted',
              title: status === 'approved' ? 'Therapist Connection Approved' : 'Connection Request Updated',
              body:
                status === 'approved'
                  ? 'Your therapist approved access and can now view observations and collaborate!'
                  : 'Your therapist connection request was declined.',
              link_path: '/parent/therapist',
              is_read: false,
              created_at: new Date().toISOString(),
            },
          ]
        : [];
      const next = {
        ...curr,
        connections: nextConns,
        conversations: nextConvs,
        notifications: [...notif, ...curr.notifications],
      };
      broadcastDataSlice(next);
      return next;
    });
  },

  reviewHomeObservation(obsId, notes, reply, usedInPlanning = false) {
    set((curr) => {
      const obs = curr.observations.find((o) => o.id === obsId);
      const nextObs = curr.observations.map((o) =>
        o.id === obsId
          ? {
              ...o,
              reviewed_by_therapist: true,
              therapist_notes: notes,
              therapist_reply: reply,
              reviewed_at: new Date().toISOString(),
              used_in_planning: usedInPlanning || o.used_in_planning,
            }
          : o
      );
      const notif: AppNotification[] =
        obs && reply
          ? [
              {
                id: uid('notif'),
                recipient_id: obs.parent_id,
                event_type: 'observation',
                title: 'Therapist Replied to Home Observation',
                body: reply.slice(0, 110),
                link_path: '/parent/observations',
                is_read: false,
                created_at: new Date().toISOString(),
              },
            ]
          : [];
      const next = { ...curr, observations: nextObs, notifications: [...notif, ...curr.notifications] };
      broadcastDataSlice(next);
      return next;
    });
  },

  scheduleAppointment(payload) {
    const s = get();
    const therapistId = s.currentUser?.id || DEMO_THERAPIST_PROFILE.id;
    const child = s.children.find((c) => c.id === payload.child_id);
    if (!child) return { ok: false, error: 'Selected child profile was not found.' };

    const startMs = new Date(payload.scheduled_start).getTime();
    const endMs = startMs + payload.duration_minutes * 60_000;

    // Prevent overlapping therapist appointments
    const conflict = s.appointments.find((a) => {
      if (a.therapist_id !== therapistId || a.status === 'cancelled') return false;
      const aStart = new Date(a.scheduled_start).getTime();
      const aEnd = aStart + a.duration_minutes * 60_000;
      return startMs < aEnd && endMs > aStart;
    });
    if (conflict) {
      return {
        ok: false,
        error: `Overlapping appointment conflict at ${new Date(conflict.scheduled_start).toLocaleString()}. Please choose another slot.`,
      };
    }

    const appt: Appointment = {
      id: uid('appt'),
      child_id: payload.child_id,
      parent_id: child.parent_id,
      therapist_id: therapistId,
      scheduled_start: payload.scheduled_start,
      duration_minutes: payload.duration_minutes,
      mode: payload.mode,
      status: 'scheduled',
      objectives: payload.objectives,
      meeting_room_code: payload.mode === 'online' ? `CARE-${child.first_name.toUpperCase()}-${Math.floor(100 + Math.random() * 899)}` : '',
    };

    const notif: AppNotification = {
      id: uid('notif'),
      recipient_id: child.parent_id,
      event_type: 'appointment',
      title: 'New Therapy Session Scheduled',
      body: `${appt.mode === 'online' ? 'Online' : 'In-Person'} session on ${new Date(appt.scheduled_start).toLocaleString()}: ${appt.objectives}`,
      link_path: '/parent/sessions',
      is_read: false,
      created_at: new Date().toISOString(),
    };

    set((curr) => {
      const next = {
        ...curr,
        appointments: [appt, ...curr.appointments],
        notifications: [notif, ...curr.notifications],
      };
      broadcastDataSlice(next);
      return next;
    });
    return { ok: true };
  },

  updateAppointmentStatus(apptId, status) {
    set((curr) => {
      const target = curr.appointments.find((a) => a.id === apptId);
      const nextAppts = curr.appointments.map((a) => (a.id === apptId ? { ...a, status } : a));
      const notif: AppNotification[] = target
        ? [
            {
              id: uid('notif'),
              recipient_id: target.parent_id,
              event_type: 'appointment',
              title: `Appointment ${status.replace('_', ' ')}`,
              body: `Your appointment on ${new Date(target.scheduled_start).toLocaleString()} is now ${status}.`,
              link_path: '/parent/sessions',
              is_read: false,
              created_at: new Date().toISOString(),
            },
          ]
        : [];
      const next = { ...curr, appointments: nextAppts, notifications: [...notif, ...curr.notifications] };
      broadcastDataSlice(next);
      return next;
    });
  },

  async generateSessionPlan({ childId, objective, selectedObservationIds = [], difficultyLevel }) {
    set({ plannerLoading: true });
    const s = get();
    const child = s.children.find((c) => c.id === childId) || s.children[0];
    const relObs = s.observations.filter(
      (o) =>
        o.child_id === child.id &&
        (selectedObservationIds.length === 0 || selectedObservationIds.includes(o.id))
    );
    // Anonymized non-PII themes only
    const obsThemes = relObs
      .slice(0, 4)
      .flatMap((o) => [o.difficulties_experienced, o.positive_improvements, o.activities_performed])
      .filter(Boolean);

    const planId = uid('plan');
    let rawPlan: any = null;
    let source = 'rule_based_fallback';

    try {
      const res = await fetch('/api/calmstep/collab-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          age_years: child.age_years,
          preferred_language: child.preferred_language,
          favorite_animals: child.favorite_animals,
          favorite_characters: child.favorite_characters,
          favorite_activities: child.favorite_activities,
          sensory_preferences: child.sensory_preferences,
          communication_preferences: child.communication_preferences,
          therapist_objective: objective,
          observation_themes: obsThemes,
          difficulty_level: difficultyLevel,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        rawPlan = data.plan;
        source = data.source || 'gemini_ai';
      }
    } catch {
      // Offline / frontend-only fallback handled cleanly below
    }

    if (!rawPlan) {
      const animal = (child.favorite_animals[0] || 'Elephant').replace(/s$/i, '');
      const hasSharing =
        obsThemes.join(' ').toLowerCase().includes('shar') ||
        objective.toLowerCase().includes('shar');
      rawPlan = {
        title: `${animal} Personalized Therapy Plan`,
        objective,
        difficulty_level: difficultyLevel,
        sensory_break_notes:
          child.sensory_preferences || 'Keep animations gentle and allow sensory break anytime.',
        home_practice_notes: `Practice 5 minutes of ${animal}-themed turn-taking at home.`,
        activities: [
          {
            activity_type: 'emotion_recognition',
            title: `${animal} Expression Detective`,
            instructions: `Use warm spoken narration to find happy, calm, and surprised ${animal} faces.`,
            duration_minutes: 5,
            visual_materials: 'Large high-contrast emotion cards',
            communication_support: child.communication_preferences || 'Voice + Picture selection',
            difficulty_level: difficultyLevel,
          },
          {
            activity_type: 'interactive_story',
            title: hasSharing
              ? `${animal} Learns to Share Favorite Toys`
              : `${animal}'s Friendly Playground Turn-Taking`,
            instructions: `Short branching story letting the child help ${animal} share and ask kindly.`,
            duration_minutes: 7,
            visual_materials: `Illustrated ${animal} social story panels`,
            communication_support: 'Tap choice buttons with gentle feedback',
            difficulty_level: difficultyLevel,
          },
          {
            activity_type: 'picture_matching',
            title: `${animal} & Friends Pair Match`,
            instructions: 'Tap or drag matching friendly animals, colors, and shapes.',
            duration_minutes: 5,
            visual_materials: 'Tap/Drag interactive picture tiles',
            communication_support: 'Visual hint cue when needed',
            difficulty_level: difficultyLevel,
          },
          {
            activity_type: 'routine_sequencing',
            title: 'Everyday Routine Picture Steps',
            instructions: 'Arrange illustrated routine cards (washing hands or brushing teeth) in sequence.',
            duration_minutes: 5,
            visual_materials: 'Step-by-step picture cards',
            communication_support: 'Spoken step labels',
            difficulty_level: difficultyLevel,
          },
          {
            activity_type: 'communication_board',
            title: 'Picture Needs & Feelings Board',
            instructions: 'Practise tapping "I need help", "I want water", or "I need a break".',
            duration_minutes: 4,
            visual_materials: 'AAC Communication Tiles',
            communication_support: 'Voice playback + therapist badge',
            difficulty_level: 1,
          },
          {
            activity_type: 'sensory_break',
            title: 'Gentle Bubbles Breathing Reset',
            instructions: 'Slow calming breath animations and soothing floating bubbles.',
            duration_minutes: 3,
            visual_materials: 'Floating pastel bubbles',
            communication_support: 'Zero pressure calm rest',
            difficulty_level: 1,
          },
        ],
      };
    }

    const activities: SessionPlanActivity[] = (rawPlan.activities || []).map(
      (a: any, idx: number) => ({
        id: uid('pact'),
        plan_id: planId,
        sort_order: idx,
        activity_type: a.activity_type as CollabActivityType,
        title: a.title,
        instructions: a.instructions,
        duration_minutes: a.duration_minutes || 5,
        visual_materials: a.visual_materials || '',
        communication_support: a.communication_support || '',
        difficulty_level: (a.difficulty_level || difficultyLevel) as 1 | 2 | 3,
      })
    );

    const created: SessionPlan = {
      id: planId,
      child_id: child.id,
      therapist_id: s.currentUser?.id || DEMO_THERAPIST_PROFILE.id,
      title: rawPlan.title,
      objective: rawPlan.objective,
      difficulty_level: (rawPlan.difficulty_level || difficultyLevel) as 1 | 2 | 3,
      sensory_break_notes: rawPlan.sensory_break_notes || '',
      home_practice_notes: rawPlan.home_practice_notes || '',
      ai_generated: true,
      ai_provider_label: source,
      status: 'draft',
      activities,
      created_at: new Date().toISOString(),
    };

    set((curr) => {
      const next = {
        ...curr,
        plans: [created, ...curr.plans],
        plannerLoading: false,
        lastPlannerSource: source,
      };
      broadcastDataSlice(next);
      return next;
    });
    return created;
  },

  updateSessionPlan(plan) {
    set((curr) => {
      const exists = curr.plans.some((p) => p.id === plan.id);
      const nextPlans = exists
        ? curr.plans.map((p) => (p.id === plan.id ? plan : p))
        : [plan, ...curr.plans];
      const next = { ...curr, plans: nextPlans };
      broadcastDataSlice(next);
      return next;
    });
  },

  approveSessionPlan(planId) {
    set((curr) => {
      const nextPlans = curr.plans.map((p) =>
        p.id === planId ? { ...p, status: 'approved' as const } : p
      );
      const next = { ...curr, plans: nextPlans };
      broadcastDataSlice(next);
      return next;
    });
  },

  assignHomeActivity(payload) {
    const s = get();
    const child = s.children.find((c) => c.id === payload.child_id);
    const therapistId = s.currentUser?.id || DEMO_THERAPIST_PROFILE.id;
    const item: HomeActivity = {
      id: uid('ha'),
      therapist_id: therapistId,
      ...payload,
      status: 'assigned',
      created_at: new Date().toISOString(),
    };
    const notif: AppNotification[] = child
      ? [
          {
            id: uid('notif'),
            recipient_id: child.parent_id,
            event_type: 'home_activity',
            title: 'New Home Activity Assigned',
            body: `Therapist assigned "${payload.title}" (${payload.expected_duration_min} min) for ${child.first_name}.`,
            link_path: '/parent/activities',
            is_read: false,
            created_at: new Date().toISOString(),
          },
        ]
      : [];
    set((curr) => {
      const next = {
        ...curr,
        homeActivities: [item, ...curr.homeActivities],
        notifications: [...notif, ...curr.notifications],
      };
      broadcastDataSlice(next);
      return next;
    });
  },

  startTherapySession(childId, plan, appointmentId) {
    const s = get();
    const child = s.children.find((c) => c.id === childId) || s.children[0];
    const chosenPlan =
      plan || s.plans.find((p) => p.child_id === child.id && p.status === 'approved') || s.plans[0];
    const sess: TherapySessionState = {
      ...createInitialSessionState(),
      id: uid('sess'),
      child_id: child.id,
      therapist_id: s.currentUser?.id || DEMO_THERAPIST_PROFILE.id,
      plan_id: chosenPlan?.id,
      appointment_id: appointmentId,
      status: 'active',
      current_activity_index: 0,
      activities: chosenPlan?.activities || DEMO_PLANS[0].activities,
      difficulty_level: chosenPlan?.difficulty_level || 1,
      companion_avatar: child.companion_avatar || 'elephant',
      language: child.preferred_language || 'en',
      started_at: new Date().toISOString(),
      last_adaptation_reason: `Session started with "${chosenPlan?.title || 'Collaborative Session'}"!`,
    };
    set((curr) => {
      const next = {
        ...curr,
        liveSession: sess,
        activityResponses: [],
        engagementEvents: [
          {
            id: uid('ev'),
            session_id: sess.id,
            child_id: child.id,
            event_type: 'session_started',
            source: 'therapist' as const,
            label: `Started interactive session for ${child.first_name}`,
            created_at: new Date().toISOString(),
          },
        ],
      };
      broadcastDataSlice(next);
      return next;
    });
  },

  updateLiveSession(patch, reason) {
    set((curr) => {
      const nextSession = {
        ...curr.liveSession,
        ...patch,
        last_adaptation_reason: reason || curr.liveSession.last_adaptation_reason,
      };
      const next = { ...curr, liveSession: nextSession };
      broadcastDataSlice(next);
      return next;
    });
  },

  stepSessionActivity(direction) {
    set((curr) => {
      const total = curr.liveSession.activities.length;
      if (total === 0) return curr;
      let targetIdx =
        direction === -1 || direction === 1
          ? curr.liveSession.current_activity_index + direction
          : direction;
      targetIdx = Math.max(0, Math.min(total - 1, targetIdx));
      const nextAct = curr.liveSession.activities[targetIdx];
      const nextSession: TherapySessionState = {
        ...curr.liveSession,
        status: nextAct.activity_type === 'sensory_break' ? 'sensory_break' : 'active',
        current_activity_index: targetIdx,
        consecutive_difficulties: 0,
        hint_banner: null,
        last_adaptation_reason: `Moved to activity ${targetIdx + 1}: ${nextAct.title}`,
      };
      const next = { ...curr, liveSession: nextSession };
      broadcastDataSlice(next);
      return next;
    });
  },

  tickSessionSecond() {
    set((curr) => {
      const ls = curr.liveSession;
      if (ls.status !== 'active' && ls.status !== 'sensory_break') return curr;
      const isActive = ls.status === 'active';
      const nextStreak = isActive ? ls.current_streak_sec + 1 : 0;
      const nextLongest = Math.max(ls.longest_engagement_streak_sec, nextStreak);
      const nextSession: TherapySessionState = {
        ...ls,
        elapsed_seconds: ls.elapsed_seconds + 1,
        sustained_engagement_seconds: isActive
          ? ls.sustained_engagement_seconds + 1
          : ls.sustained_engagement_seconds,
        break_seconds: ls.status === 'sensory_break' ? ls.break_seconds + 1 : ls.break_seconds,
        current_streak_sec: nextStreak,
        longest_engagement_streak_sec: nextLongest,
      };
      // Periodic broadcast every 5 seconds to keep observers updated without flooding
      const next = { ...curr, liveSession: nextSession };
      if (nextSession.elapsed_seconds % 5 === 0) broadcastDataSlice(next);
      return next;
    });
  },

  recordChildActivityResponse(params) {
    set((curr) => {
      const ls = curr.liveSession;
      const decision = evaluateAdaptiveResponse(ls, params.is_expected, params.response_time_ms, curr.thresholds);

      const resp: ActivityResponseRecord = {
        id: uid('resp'),
        session_id: ls.id,
        child_id: ls.child_id,
        activity_type: params.activity_type,
        prompt_text: params.prompt_text,
        selected_response: params.selected_response,
        is_expected: params.is_expected,
        response_time_ms: params.response_time_ms,
        hint_used: Boolean(params.hint_used || decision.offerHint),
        difficulty_level: ls.difficulty_level,
        created_at: new Date().toISOString(),
      };

      const ev: EngagementEventRecord = {
        id: uid('ev'),
        session_id: ls.id,
        child_id: ls.child_id,
        event_type: params.activity_type === 'communication_board' ? 'aac_message' : 'response',
        source: 'child',
        label: `${params.selected_response}${params.is_expected === true ? ' (Comfortable Match)' : ''}`,
        created_at: new Date().toISOString(),
      };

      const nextSession: TherapySessionState = {
        ...ls,
        choice_count: decision.nextChoiceCount,
        consecutive_difficulties:
          params.is_expected === false ? ls.consecutive_difficulties + 1 : 0,
        automated_hints: ls.automated_hints + (decision.offerHint ? 1 : 0),
        hint_banner: decision.hintText,
        last_adaptation_reason: decision.reason,
        status: decision.suggestSensoryBreak ? 'sensory_break' : ls.status,
        breaks_taken: ls.breaks_taken + (decision.suggestSensoryBreak ? 1 : 0),
      };

      const next = {
        ...curr,
        liveSession: nextSession,
        activityResponses: [...curr.activityResponses, resp],
        engagementEvents: [...curr.engagementEvents, ev],
      };
      broadcastDataSlice(next);
      return next;
    });
  },

  recordManualTherapistPrompt() {
    set((curr) => {
      const ls = curr.liveSession;
      const ev: EngagementEventRecord = {
        id: uid('ev'),
        session_id: ls.id,
        child_id: ls.child_id,
        event_type: 'manual_prompt',
        source: 'therapist',
        label: 'Therapist recorded 1 manual human prompt',
        created_at: new Date().toISOString(),
      };
      const next = {
        ...curr,
        liveSession: {
          ...ls,
          manual_therapist_prompts: ls.manual_therapist_prompts + 1,
        },
        engagementEvents: [...curr.engagementEvents, ev],
      };
      broadcastDataSlice(next);
      return next;
    });
  },

  recordTherapistObservation(label) {
    set((curr) => {
      const ls = curr.liveSession;
      const ev: EngagementEventRecord = {
        id: uid('ev'),
        session_id: ls.id,
        child_id: ls.child_id,
        event_type: 'therapist_observation',
        source: 'therapist',
        label: `Therapist observed: ${label}`,
        created_at: new Date().toISOString(),
      };
      const next = {
        ...curr,
        liveSession: {
          ...ls,
          last_adaptation_reason: `Therapist recorded observation: ${label}`,
        },
        engagementEvents: [...curr.engagementEvents, ev],
      };
      broadcastDataSlice(next);
      return next;
    });
  },

  triggerSensoryBreak(reason) {
    set((curr) => {
      const ls = curr.liveSession;
      const ev: EngagementEventRecord = {
        id: uid('ev'),
        session_id: ls.id,
        child_id: ls.child_id,
        event_type: 'sensory_break',
        source: 'system',
        label: reason,
        created_at: new Date().toISOString(),
      };
      const next = {
        ...curr,
        liveSession: {
          ...ls,
          status: 'sensory_break' as const,
          breaks_taken: ls.breaks_taken + 1,
          last_adaptation_reason: reason,
        },
        engagementEvents: [...curr.engagementEvents, ev],
      };
      broadcastDataSlice(next);
      return next;
    });
  },

  resumeFromSensoryBreak() {
    set((curr) => {
      const next = {
        ...curr,
        liveSession: {
          ...curr.liveSession,
          status: 'active' as const,
          hint_banner: null,
          last_adaptation_reason: 'Returned calmly from sensory break.',
        },
      };
      broadcastDataSlice(next);
      return next;
    });
  },

  endSessionAndGenerateDraftReport() {
    const s = get();
    const ls = s.liveSession;
    const child = s.children.find((c) => c.id === ls.child_id) || s.children[0];
    const plan = s.plans.find((p) => p.id === ls.plan_id);
    const totalResps = s.activityResponses.length;
    const avgLatency =
      totalResps > 0
        ? Math.round(s.activityResponses.reduce((acc, r) => acc + r.response_time_ms, 0) / totalResps)
        : 0;

    const metric: SessionMetricsRecord = {
      id: uid('met'),
      session_id: ls.id,
      child_id: child.id,
      therapist_id: ls.therapist_id,
      is_baseline: false,
      is_simulated: Boolean(s.currentUser?.is_demo),
      session_label: plan?.title || 'Interactive Collaborative Session',
      total_duration_sec: Math.max(60, ls.elapsed_seconds),
      sustained_engagement_sec: Math.max(45, ls.sustained_engagement_seconds),
      longest_engagement_interval_sec: Math.max(40, ls.longest_engagement_streak_sec),
      manual_therapist_prompts: ls.manual_therapist_prompts,
      automated_hints: ls.automated_hints,
      activities_completed: Math.max(1, ls.current_activity_index + 1),
      avg_response_time_ms: avgLatency,
      break_duration_sec: ls.break_seconds,
      therapist_observations: ls.therapist_notes || ls.last_adaptation_reason,
      recorded_at: new Date().toISOString(),
    };

    const completedTitles = ls.activities
      .slice(0, ls.current_activity_index + 1)
      .map((a) => a.title)
      .join(', ');

    const draftReport: ProgressReport = {
      id: uid('rep'),
      session_id: ls.id,
      child_id: child.id,
      therapist_id: ls.therapist_id,
      parent_id: child.parent_id,
      title: `${child.first_name} — Session Progress Draft (${new Date().toLocaleDateString()})`,
      objective_summary: plan?.objective || 'Support joyful engagement, communication, and emotional skills.',
      activities_summary: completedTitles || 'Interactive therapy session activities.',
      engagement_summary: `Sustained engagement: ${Math.round(metric.sustained_engagement_sec / 60 * 10) / 10} min (longest streak ${metric.longest_engagement_interval_sec}s), ${totalResps} interactive responses.`,
      manual_prompts_count: ls.manual_therapist_prompts,
      automated_hints_count: ls.automated_hints,
      breaks_taken: ls.breaks_taken,
      therapist_notes:
        ls.therapist_notes ||
        `${child.first_name} participated actively with ${ls.companion_avatar} companion and needed ${ls.manual_therapist_prompts} manual prompts.`,
      home_recommendations:
        plan?.home_practice_notes || `Practise ${child.favorite_animals[0] || 'animal'} turn-taking calmly at home for 5 minutes.`,
      next_session_recommendations:
        'Continue using preferred character prompts and gentle sensory breaks.',
      approval_status: 'draft',
      created_at: new Date().toISOString(),
    };

    set((curr) => {
      const nextSession: TherapySessionState = {
        ...ls,
        status: 'ended',
        ended_at: new Date().toISOString(),
      };
      const next = {
        ...curr,
        liveSession: nextSession,
        metrics: [...curr.metrics, metric],
        reports: [draftReport, ...curr.reports],
      };
      broadcastDataSlice(next);
      return next;
    });

    return draftReport;
  },

  recordBaselineMetrics(payload) {
    const therapistId = get().currentUser?.id || DEMO_THERAPIST_PROFILE.id;
    const item: SessionMetricsRecord = {
      ...payload,
      id: uid('base'),
      therapist_id: therapistId,
      recorded_at: new Date().toISOString(),
    };
    set((curr) => {
      const next = { ...curr, metrics: [...curr.metrics, item] };
      broadcastDataSlice(next);
      return next;
    });
  },

  updateProgressReport(reportId, patch) {
    set((curr) => {
      const nextReports = curr.reports.map((r) => (r.id === reportId ? { ...r, ...patch } : r));
      const next = { ...curr, reports: nextReports };
      broadcastDataSlice(next);
      return next;
    });
  },

  approveProgressReport(reportId) {
    set((curr) => {
      const target = curr.reports.find((r) => r.id === reportId);
      const nextReports = curr.reports.map((r) =>
        r.id === reportId
          ? { ...r, approval_status: 'approved' as const, approved_at: new Date().toISOString() }
          : r
      );
      const notif: AppNotification[] = target
        ? [
            {
              id: uid('notif'),
              recipient_id: target.parent_id,
              event_type: 'report',
              title: 'New Progress Report Available',
              body: `"${target.title}" was approved by your therapist and is ready to view & download.`,
              link_path: '/parent/reports',
              is_read: false,
              created_at: new Date().toISOString(),
            },
          ]
        : [];
      const next = {
        ...curr,
        reports: nextReports,
        notifications: [...notif, ...curr.notifications],
      };
      broadcastDataSlice(next);
      return next;
    });
  },

  updateThresholds(patch) {
    set((curr) => {
      const next = { ...curr, thresholds: { ...curr.thresholds, ...patch } };
      broadcastDataSlice(next);
      return next;
    });
  },

  _applySync(slice) {
    set((curr) => ({
      ...curr,
      ...slice,
      liveSession:
        slice.liveSession && Array.isArray(slice.liveSession.activities)
          ? slice.liveSession
          : curr.liveSession,
    }));
  },
}));

if (SYNC_BC) {
  SYNC_BC.onmessage = (ev) => {
    if (ev.data?.type === 'COLLAB_SYNC' && ev.data?.payload) {
      useCollabStore.getState()._applySync(ev.data.payload);
    }
  };
}
