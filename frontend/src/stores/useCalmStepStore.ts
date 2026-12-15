import { create } from 'zustand';
import { CALMSTEP_3D_VIDEOS, type CalmStep3DVideo } from '../data/calmstep3DVideos';
import {
  CALMSTEP_ACTIVITIES,
  selectNextDynamicActivity,
  type AdaptationMode,
  type CalmStepActivity,
  type ResponseTier,
} from '../data/calmstepActivities';
import { persistCalmStepEvent, persistCalmStepSession } from '../services/supabase';

export interface CalmStepLoggedEvent {
  id: string;
  step: number;
  activityId: string;
  activityTitle: string;
  category: string;
  responseTier: ResponseTier;
  adaptationMode: AdaptationMode;
  interestScore: number;
  learningCurveScore: number;
  durationSec: number;
  timestamp: string;
  reason: string;
}

export interface VideoReactionEvent {
  id: string;
  videoId: string;
  videoTitle: string;
  reactionLabel: string;
  source: 'child_tap' | 'webcam_observed';
  interestScore: number;
  eyeComfortMode: boolean;
  timestamp: string;
}

export interface DemoBaselineBenchmark {
  label: string;
  baselineSustainedSec: number;
  baselinePrompts: number;
  sampleHistory: CalmStepLoggedEvent[];
}

const DEMO_BENCHMARK: DemoBaselineBenchmark = {
  label: 'Traditional Flat-Card Baseline (Simulated Benchmark)',
  baselineSustainedSec: 195,
  baselinePrompts: 11,
  sampleHistory: [
    {
      id: 'demo_ev_1',
      step: 1,
      activityId: 'emo_1_silly_monster',
      activityTitle: 'Silly Monster Face-Off',
      category: 'Emotions',
      responseTier: 'with_prompt',
      adaptationMode: 'standard',
      interestScore: 62,
      learningCurveScore: 35,
      durationSec: 42,
      timestamp: new Date(Date.now() - 420_000).toISOString(),
      reason: 'Initial warm-up with prompt -> simplified to easy-win mode.',
    },
    {
      id: 'demo_ev_2',
      step: 2,
      activityId: 'emo_3_stole_giggle',
      activityTitle: 'Who Stole the Giggle?',
      category: 'Emotions',
      responseTier: 'with_cue',
      adaptationMode: 'simplified',
      interestScore: 76,
      learningCurveScore: 52,
      durationSec: 55,
      timestamp: new Date(Date.now() - 350_000).toISOString(),
      reason: 'Engaged with 3D giggle reaction under Visual Cue + Zoom.',
    },
    {
      id: 'demo_ev_3',
      step: 3,
      activityId: 'emo_2_weather_match',
      activityTitle: 'Make the Weather Match',
      category: 'Emotions',
      responseTier: 'independent',
      adaptationMode: 'visual_cue_zoom',
      interestScore: 84,
      learningCurveScore: 68,
      durationSec: 64,
      timestamp: new Date(Date.now() - 280_000).toISOString(),
      reason: 'Independent match turned rainy 3D cloud into golden sun!',
    },
    {
      id: 'demo_ev_4',
      step: 4,
      activityId: 'com_9_magic_more',
      activityTitle: 'Magic "More" Bubble',
      category: 'Communication',
      responseTier: 'independent',
      adaptationMode: 'standard',
      interestScore: 91,
      learningCurveScore: 80,
      durationSec: 72,
      timestamp: new Date(Date.now() - 190_000).toISOString(),
      reason: 'High webcam engagement watching rainbow 3D bubble inflate.',
    },
    {
      id: 'demo_ev_5',
      step: 5,
      activityId: 'soc_24_pass_beat_ball',
      activityTitle: 'Pass-the-Beat Ball',
      category: 'Social Situations',
      responseTier: 'independent',
      adaptationMode: 'standard',
      interestScore: 94,
      learningCurveScore: 90,
      durationSec: 88,
      timestamp: new Date(Date.now() - 95_000).toISOString(),
      reason: 'Sustained 3D ball turn-taking paired with therapist real-room ball.',
    },
  ],
};

const SYNC_CHANNEL = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('calmstep_dual_dashboard') : null;
const STORAGE_KEY = 'calmstep_live_state_v1';

interface CalmStepState {
  sessionId: string;
  participantId: string;
  childViewMode: 'activities' | 'videos';
  activeActivity: CalmStepActivity;
  activeVideo: CalmStep3DVideo;
  videoIsPlaying: boolean;
  eyeComfortMode: boolean;
  videoReactions: VideoReactionEvent[];
  liveCamPreviewFrame: string | null;

  adaptationMode: AdaptationMode;
  reactionTriggered: string | null;
  reactionMessage: string;
  sustainedEngagementSec: number;
  sustainedStreak: number;
  consecutivePrompts: number;
  independentCount: number;
  cueCount: number;
  promptCount: number;
  resetRecoveries: number;
  webcamInterestScore: number;
  webcamActive: boolean;
  webcamStateLabel: string;
  lastAdaptationReason: string;
  learningCurveScore: number;
  events: CalmStepLoggedEvent[];
  resetSecondsLeft: number;
  demoModeLoaded: boolean;
  baselineBenchmark: DemoBaselineBenchmark;
  aiSummaryText: string;
  aiTwistLoading: boolean;
  syncSourceLabel: string;

  setChildViewMode: (mode: 'activities' | 'videos') => void;
  play3DVideo: (videoId: string) => void;
  toggleVideoPlay: () => void;
  toggleEyeComfort: () => void;
  logVideoReaction: (reactionLabel: string, source: 'child_tap' | 'webcam_observed') => void;
  setLiveCamPreviewFrame: (frameDataUrl: string | null) => void;

  setAdaptationMode: (mode: AdaptationMode, reason?: string) => void;
  setActiveActivity: (activity: CalmStepActivity, reason?: string) => void;
  setWebcamTelemetry: (score: number, active: boolean, label: string) => void;
  logResponse: (tier: ResponseTier, selectedOptionId?: string) => void;
  triggerCalmReset: (reason?: string) => void;
  tickSecond: () => void;
  advanceNextDynamic: () => void;
  loadDemoDataset: (enable: boolean) => void;
  generateAiTwist: () => Promise<void>;
  generateAiSummary: () => Promise<void>;
  resetLiveSession: () => void;
  applyExternalSync: (snapshot: Partial<CalmStepState>) => void;
}

function broadcastSnapshot(state: CalmStepState) {
  const payload = {
    sessionId: state.sessionId,
    participantId: state.participantId,
    childViewMode: state.childViewMode,
    activeActivity: state.activeActivity,
    activeVideo: state.activeVideo,
    videoIsPlaying: state.videoIsPlaying,
    eyeComfortMode: state.eyeComfortMode,
    videoReactions: state.videoReactions,
    adaptationMode: state.adaptationMode,
    reactionTriggered: state.reactionTriggered,
    reactionMessage: state.reactionMessage,
    sustainedEngagementSec: state.sustainedEngagementSec,
    sustainedStreak: state.sustainedStreak,
    consecutivePrompts: state.consecutivePrompts,
    independentCount: state.independentCount,
    cueCount: state.cueCount,
    promptCount: state.promptCount,
    resetRecoveries: state.resetRecoveries,
    webcamInterestScore: state.webcamInterestScore,
    webcamActive: state.webcamActive,
    webcamStateLabel: state.webcamStateLabel,
    lastAdaptationReason: state.lastAdaptationReason,
    learningCurveScore: state.learningCurveScore,
    events: state.events,
    resetSecondsLeft: state.resetSecondsLeft,
    demoModeLoaded: state.demoModeLoaded,
    aiSummaryText: state.aiSummaryText,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore
  }
  try {
    SYNC_CHANNEL?.postMessage({ type: 'CALMSTEP_SYNC', payload });
  } catch {
    // ignore
  }
}

function normalizeVideo(raw?: Partial<CalmStep3DVideo> | null): CalmStep3DVideo {
  const canonical =
    (raw?.id && CALMSTEP_3D_VIDEOS.find((v) => v.id === raw.id)) || CALMSTEP_3D_VIDEOS[0];
  if (!raw || !Array.isArray(raw.interactiveTargets) || raw.interactiveTargets.length === 0) {
    return canonical;
  }
  return { ...canonical, ...raw, interactiveTargets: raw.interactiveTargets };
}

function loadSavedInitial(): Partial<CalmStepState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...parsed,
        activeVideo: normalizeVideo(parsed.activeVideo),
        videoReactions: Array.isArray(parsed.videoReactions) ? parsed.videoReactions : [],
        events: Array.isArray(parsed.events) ? parsed.events : [],
      };
    }
  } catch {
    // ignore
  }
  return {};
}

const saved = loadSavedInitial();

export const useCalmStepStore = create<CalmStepState>((set, get) => ({
  sessionId: saved.sessionId || `cs_${Date.now().toString(36)}`,
  participantId: saved.participantId || 'EA-101',
  childViewMode: saved.childViewMode || 'activities',
  activeActivity: saved.activeActivity?.options ? saved.activeActivity : CALMSTEP_ACTIVITIES[0],
  activeVideo: normalizeVideo(saved.activeVideo),
  videoIsPlaying: saved.videoIsPlaying ?? true,
  eyeComfortMode: saved.eyeComfortMode ?? true,
  videoReactions: saved.videoReactions || [],
  liveCamPreviewFrame: null, // Strictly in-memory only; never persisted

  adaptationMode: saved.adaptationMode || 'standard',
  reactionTriggered: null,
  reactionMessage: '',
  sustainedEngagementSec: saved.sustainedEngagementSec ?? 0,
  sustainedStreak: saved.sustainedStreak ?? 0,
  consecutivePrompts: saved.consecutivePrompts ?? 0,
  independentCount: saved.independentCount ?? 0,
  cueCount: saved.cueCount ?? 0,
  promptCount: saved.promptCount ?? 0,
  resetRecoveries: saved.resetRecoveries ?? 0,
  webcamInterestScore: saved.webcamInterestScore ?? 78,
  webcamActive: saved.webcamActive ?? false,
  webcamStateLabel: saved.webcamStateLabel || 'Digital Interaction Tracking',
  lastAdaptationReason: saved.lastAdaptationReason || 'Ready in calm Standard 3D Mode (3 choices).',
  learningCurveScore: saved.learningCurveScore ?? 30,
  events: saved.events || [],
  resetSecondsLeft: saved.resetSecondsLeft ?? 0,
  demoModeLoaded: saved.demoModeLoaded ?? false,
  baselineBenchmark: DEMO_BENCHMARK,
  aiSummaryText: saved.aiSummaryText || '',
  aiTwistLoading: false,
  syncSourceLabel: 'local_and_supabase_ready',

  setChildViewMode(mode) {
    set((s) => {
      const next = { ...s, childViewMode: mode };
      broadcastSnapshot(next);
      return next;
    });
  },

  play3DVideo(videoId) {
    const found = CALMSTEP_3D_VIDEOS.find((v) => v.id === videoId) || CALMSTEP_3D_VIDEOS[0];
    set((s) => {
      const next = {
        ...s,
        childViewMode: 'videos' as const,
        activeVideo: found,
        videoIsPlaying: true,
        lastAdaptationReason: `Therapist started 3D Interactive Story Clip: "${found.title}".`,
      };
      broadcastSnapshot(next);
      return next;
    });
  },

  toggleVideoPlay() {
    set((s) => {
      const next = { ...s, videoIsPlaying: !s.videoIsPlaying };
      broadcastSnapshot(next);
      return next;
    });
  },

  toggleEyeComfort() {
    set((s) => {
      const next = { ...s, eyeComfortMode: !s.eyeComfortMode };
      broadcastSnapshot(next);
      return next;
    });
  },

  logVideoReaction(reactionLabel, source) {
    const s = get();
    const rec: VideoReactionEvent = {
      id: `vreact_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      videoId: s.activeVideo.id,
      videoTitle: s.activeVideo.title,
      reactionLabel,
      source,
      interestScore: s.webcamInterestScore,
      eyeComfortMode: s.eyeComfortMode,
      timestamp: new Date().toISOString(),
    };
    const nextCurve = Math.min(100, s.learningCurveScore + (source === 'child_tap' ? 6 : 3));
    set((curr) => {
      const next = {
        ...curr,
        videoReactions: [rec, ...curr.videoReactions].slice(0, 40),
        learningCurveScore: nextCurve,
      };
      broadcastSnapshot(next);
      return next;
    });

    persistCalmStepEvent({
      id: rec.id,
      session_id: s.sessionId,
      activity_id: rec.videoId,
      activity_title: rec.videoTitle,
      category: '3D Video Reaction',
      response_tier: source,
      adaptation_mode: s.eyeComfortMode ? 'eye_comfort' : 'standard',
      interest_score: rec.interestScore,
      learning_curve_score: nextCurve,
      duration_sec: 6,
      created_at: rec.timestamp,
    });
  },

  setLiveCamPreviewFrame(frameDataUrl) {
    set({ liveCamPreviewFrame: frameDataUrl });
    try {
      SYNC_CHANNEL?.postMessage({ type: 'CALMSTEP_CAM_FRAME', frame: frameDataUrl });
    } catch {
      // ignore
    }
  },

  setAdaptationMode(mode, reason) {
    set((s) => {
      const next = {
        ...s,
        childViewMode: 'activities' as const,
        adaptationMode: mode,
        resetSecondsLeft: mode === 'calm_reset' ? 15 : 0,
        lastAdaptationReason: reason || `Therapist switched to ${mode.replace(/_/g, ' ')} mode.`,
      };
      broadcastSnapshot(next);
      return next;
    });
  },

  setActiveActivity(activity, reason) {
    set((s) => {
      const next = {
        ...s,
        childViewMode: 'activities' as const,
        activeActivity: activity,
        reactionTriggered: null,
        reactionMessage: '',
        lastAdaptationReason: reason || `Active 3D activity: ${activity.title}`,
      };
      broadcastSnapshot(next);
      return next;
    });
  },

  setWebcamTelemetry(score, active, label) {
    set((s) => {
      const next = {
        ...s,
        webcamInterestScore: score,
        webcamActive: active,
        webcamStateLabel: label,
      };
      broadcastSnapshot(next);
      return next;
    });
  },

  logResponse(tier, selectedOptionId) {
    const s = get();
    const chosenOpt =
      s.activeActivity.options.find((o) => o.id === selectedOptionId) ||
      s.activeActivity.options.find((o) => o.isTarget) ||
      s.activeActivity.options[0];

    const nextConsecutivePrompts = tier === 'with_prompt' ? s.consecutivePrompts + 1 : 0;
    const nextStreak = tier === 'independent' ? s.sustainedStreak + 1 : tier === 'with_cue' ? s.sustainedStreak : 0;
    const completedIds = s.events.map((e) => e.activityId);

    const curveDelta = tier === 'independent' ? 10 : tier === 'with_cue' ? 6 : 3;
    const nextCurveScore = Math.min(100, Math.max(25, s.learningCurveScore + curveDelta));

    const { nextActivity, nextMode, reason } = selectNextDynamicActivity(
      s.activeActivity,
      tier,
      nextConsecutivePrompts,
      completedIds
    );

    const newEvent: CalmStepLoggedEvent = {
      id: `ev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      step: s.events.length + 1,
      activityId: s.activeActivity.id,
      activityTitle: s.activeActivity.title,
      category: s.activeActivity.category,
      responseTier: tier,
      adaptationMode: s.adaptationMode,
      interestScore: s.webcamInterestScore,
      learningCurveScore: nextCurveScore,
      durationSec: 25,
      timestamp: new Date().toISOString(),
      reason,
    };

    const nextEvents = [...s.events, newEvent];
    const nextIndep = s.independentCount + (tier === 'independent' ? 1 : 0);
    const nextCue = s.cueCount + (tier === 'with_cue' ? 1 : 0);
    const nextPrompt = s.promptCount + (tier === 'with_prompt' ? 1 : 0);
    const nextResets = s.resetRecoveries + (nextMode === 'calm_reset' ? 1 : 0);

    const reaction = s.activeActivity.reactionAnimation;
    const reactionMsg = chosenOpt?.reactionNote || 'Nice steady trying!';

    set((curr) => {
      const updated = {
        ...curr,
        reactionTriggered: reaction,
        reactionMessage: reactionMsg,
        independentCount: nextIndep,
        cueCount: nextCue,
        promptCount: nextPrompt,
        sustainedStreak: nextStreak,
        consecutivePrompts: nextConsecutivePrompts,
        resetRecoveries: nextResets,
        learningCurveScore: nextCurveScore,
        events: nextEvents,
        lastAdaptationReason: reason,
      };
      broadcastSnapshot(updated);
      return updated;
    });

    persistCalmStepSession({
      id: s.sessionId,
      participant_id: s.participantId,
      status: 'active',
      adaptation_mode: nextMode,
      sustained_engagement_sec: s.sustainedEngagementSec,
      independent_count: nextIndep,
      cue_count: nextCue,
      prompt_count: nextPrompt,
      reset_recoveries: nextResets,
      avg_interest_score: s.webcamInterestScore,
      is_demo: s.demoModeLoaded,
    });
    persistCalmStepEvent({
      id: newEvent.id,
      session_id: s.sessionId,
      activity_id: newEvent.activityId,
      activity_title: newEvent.activityTitle,
      category: newEvent.category,
      response_tier: newEvent.responseTier,
      adaptation_mode: newEvent.adaptationMode,
      interest_score: newEvent.interestScore,
      learning_curve_score: newEvent.learningCurveScore,
      duration_sec: newEvent.durationSec,
      created_at: newEvent.timestamp,
    });

    window.setTimeout(() => {
      set((curr) => {
        const transitioned = {
          ...curr,
          activeActivity: nextActivity,
          adaptationMode: nextMode,
          resetSecondsLeft: nextMode === 'calm_reset' ? 15 : 0,
          reactionTriggered: null,
        };
        broadcastSnapshot(transitioned);
        return transitioned;
      });
    }, 1300);
  },

  triggerCalmReset(reason) {
    set((s) => {
      const next = {
        ...s,
        childViewMode: 'activities' as const,
        adaptationMode: 'calm_reset' as AdaptationMode,
        resetSecondsLeft: 15,
        resetRecoveries: s.resetRecoveries + 1,
        lastAdaptationReason: reason || '15-second 3D Calm Reset Sanctuary activated to restore comfortable focus.',
      };
      broadcastSnapshot(next);
      return next;
    });
  },

  tickSecond() {
    const s = get();
    if (s.adaptationMode === 'calm_reset') {
      if (s.resetSecondsLeft > 1) {
        set({ resetSecondsLeft: s.resetSecondsLeft - 1 });
      } else {
        const easyWin = CALMSTEP_ACTIVITIES.find((a) => a.isEasyWin && a.id !== s.activeActivity.id) || CALMSTEP_ACTIVITIES[0];
        set((curr) => {
          const resumed = {
            ...curr,
            adaptationMode: 'simplified' as AdaptationMode,
            resetSecondsLeft: 0,
            activeActivity: easyWin,
            consecutivePrompts: 0,
            lastAdaptationReason: 'Calm Reset completed — gently resumed with an uplifting easy-win 3D activity.',
          };
          broadcastSnapshot(resumed);
          return resumed;
        });
      }
    } else {
      set((curr) => {
        const nextSec = curr.sustainedEngagementSec + 1;
        if (nextSec % 5 === 0) {
          broadcastSnapshot({ ...curr, sustainedEngagementSec: nextSec });
        }
        return { sustainedEngagementSec: nextSec };
      });
    }
  },

  advanceNextDynamic() {
    const s = get();
    const completedIds = s.events.map((e) => e.activityId);
    const { nextActivity, nextMode, reason } = selectNextDynamicActivity(
      s.activeActivity,
      'independent',
      0,
      completedIds
    );
    set((curr) => {
      const next = {
        ...curr,
        childViewMode: 'activities' as const,
        activeActivity: nextActivity,
        adaptationMode: nextMode,
        reactionTriggered: null,
        reactionMessage: '',
        lastAdaptationReason: `Therapist advanced to next activity: ${reason}`,
      };
      broadcastSnapshot(next);
      return next;
    });
  },

  loadDemoDataset(enable) {
    if (!enable) {
      get().resetLiveSession();
      return;
    }
    set((s) => {
      const next = {
        ...s,
        sessionId: 'cs_demo_showcase',
        demoModeLoaded: true,
        sustainedEngagementSec: 321,
        sustainedStreak: 3,
        independentCount: 3,
        cueCount: 1,
        promptCount: 1,
        resetRecoveries: 1,
        webcamInterestScore: 89,
        learningCurveScore: 90,
        events: DEMO_BENCHMARK.sampleHistory,
        videoReactions: [
          {
            id: 'vr_demo_1',
            videoId: 'vid_sunny_balloon',
            videoTitle: 'Sunny Park Balloon Adventure',
            reactionLabel: 'Happy / Smile',
            source: 'child_tap' as const,
            interestScore: 88,
            eyeComfortMode: true,
            timestamp: new Date(Date.now() - 120_000).toISOString(),
          },
          {
            id: 'vr_demo_2',
            videoId: 'vid_raincloud_rainbow',
            videoTitle: "Raincloud's Cozy Rainbow",
            reactionLabel: 'Webcam Observed: Calm Attentive Viewing',
            source: 'webcam_observed' as const,
            interestScore: 91,
            eyeComfortMode: true,
            timestamp: new Date(Date.now() - 60_000).toISOString(),
          },
        ],
        activeActivity: CALMSTEP_ACTIVITIES[7],
        adaptationMode: 'standard' as AdaptationMode,
        lastAdaptationReason: 'Loaded CalmStep Demo Dataset (5 activities + 2 3D video reactions).',
      };
      broadcastSnapshot(next);
      return next;
    });
  },

  async generateAiTwist() {
    const s = get();
    set({ aiTwistLoading: true });
    try {
      const res = await fetch('/api/calmstep/twist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: s.activeActivity.category,
          adaptation_mode: s.adaptationMode,
          recent_titles: s.events.slice(-4).map((e) => e.activityTitle),
          interest_score: s.webcamInterestScore,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.activity) {
          set((curr) => {
            const next = {
              ...curr,
              childViewMode: 'activities' as const,
              activeActivity: { ...data.activity, isAiTwist: true },
              reactionTriggered: null,
              reactionMessage: '',
              aiTwistLoading: false,
              lastAdaptationReason: `Fresh 3D Activity Twist (${data.source || 'AI'}) tailored to ${curr.adaptationMode.replace(/_/g, ' ')}.`,
            };
            broadcastSnapshot(next);
            return next;
          });
          return;
        }
      }
    } catch {
      // fallback below
    }
    const idx = (s.activeActivity.number + 4) % CALMSTEP_ACTIVITIES.length;
    const alt = CALMSTEP_ACTIVITIES[idx];
    set((curr) => {
      const next = {
        ...curr,
        childViewMode: 'activities' as const,
        activeActivity: { ...alt, isAiTwist: true, title: `${alt.title} (Fresh Twist)` },
        aiTwistLoading: false,
        lastAdaptationReason: 'Served fresh deterministic 3D activity twist (offline-ready fallback).',
      };
      broadcastSnapshot(next);
      return next;
    });
  },

  async generateAiSummary() {
    const s = get();
    try {
      const res = await fetch('/api/calmstep/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sustained_engagement_sec: s.sustainedEngagementSec,
          baseline_sustained_sec: s.baselineBenchmark.baselineSustainedSec,
          independent_count: s.independentCount,
          cue_count: s.cueCount,
          prompt_count: s.promptCount,
          baseline_prompts: s.baselineBenchmark.baselinePrompts,
          reset_recoveries: s.resetRecoveries,
          avg_interest_score: s.webcamInterestScore,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        set((curr) => {
          const next = { ...curr, aiSummaryText: data.summary };
          broadcastSnapshot(next);
          return next;
        });
        return;
      }
    } catch {
      // fallback
    }
    const baseSec = s.baselineBenchmark.baselineSustainedSec;
    const engGain = baseSec > 0 ? Math.round(((s.sustainedEngagementSec - baseSec) / baseSec) * 100) : 0;
    const basePrompts = s.baselineBenchmark.baselinePrompts;
    const promptDrop = basePrompts > 0 ? Math.round(((basePrompts - s.promptCount) / basePrompts) * 100) : 0;
    const fallbackSummary =
      `Sustained 3D engagement reached ${Math.round(s.sustainedEngagementSec / 60 * 10) / 10} min (${engGain >= 0 ? `+${engGain}%` : `${engGain}%`} vs ${Math.round(baseSec / 60 * 10) / 10} min baseline). ` +
      `Recorded ${s.independentCount} Independent, ${s.cueCount} With Cue, and ${s.promptCount} With Prompt responses (${promptDrop}% prompt reduction vs baseline ${basePrompts}), with ${s.resetRecoveries} Calm Reset recoverie(s).`;
    set((curr) => {
      const next = { ...curr, aiSummaryText: fallbackSummary };
      broadcastSnapshot(next);
      return next;
    });
  },

  resetLiveSession() {
    set(() => {
      const fresh: CalmStepState = {
        ...get(),
        sessionId: `cs_${Date.now().toString(36)}`,
        childViewMode: 'activities',
        activeActivity: CALMSTEP_ACTIVITIES[0],
        activeVideo: CALMSTEP_3D_VIDEOS[0],
        videoIsPlaying: true,
        eyeComfortMode: true,
        videoReactions: [],
        adaptationMode: 'standard',
        reactionTriggered: null,
        reactionMessage: '',
        sustainedEngagementSec: 0,
        sustainedStreak: 0,
        consecutivePrompts: 0,
        independentCount: 0,
        cueCount: 0,
        promptCount: 0,
        resetRecoveries: 0,
        learningCurveScore: 30,
        events: [],
        resetSecondsLeft: 0,
        demoModeLoaded: false,
        aiSummaryText: '',
        lastAdaptationReason: 'Started fresh CalmStep 3D session in Standard Mode.',
      };
      broadcastSnapshot(fresh);
      return fresh;
    });
  },

  applyExternalSync(snapshot) {
    set((s) => ({
      ...s,
      ...snapshot,
      activeVideo: snapshot.activeVideo ? normalizeVideo(snapshot.activeVideo) : s.activeVideo,
      activeActivity: snapshot.activeActivity?.options ? snapshot.activeActivity : s.activeActivity,
      videoReactions: Array.isArray(snapshot.videoReactions) ? snapshot.videoReactions : s.videoReactions,
      events: Array.isArray(snapshot.events) ? snapshot.events : s.events,
    }));
  },
}));

if (SYNC_CHANNEL) {
  SYNC_CHANNEL.onmessage = (ev) => {
    if (ev.data?.type === 'CALMSTEP_SYNC' && ev.data?.payload) {
      useCalmStepStore.getState().applyExternalSync(ev.data.payload);
    }
    if (ev.data?.type === 'CALMSTEP_CAM_FRAME') {
      useCalmStepStore.setState({ liveCamPreviewFrame: ev.data.frame || null });
    }
  };
}
