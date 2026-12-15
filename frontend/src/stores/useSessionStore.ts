import { create } from 'zustand';
import { api } from '../services/api';
import { syncPseudonymousSessionToFirestore } from '../services/firebase';
import { stopSpeech } from '../services/speech';
import type { LearningReward, NextQuestionPayload, TherapySession } from '../types';

interface SessionState {
  session: TherapySession | null;
  currentQuestion: NextQuestionPayload | null;
  rewards: LearningReward[];
  lastFeedback: {
    correctness: string;
    message: string;
    explanation: string;
  } | null;
  suggestBreak: boolean;
  recommendedComplete: boolean;
  loading: boolean;
  pendingRequestId: number;
  startSession: (payload: any) => Promise<TherapySession>;
  loadSession: (sessionId: string) => Promise<void>;
  submitResponse: (payload: any) => Promise<any>;
  pauseSession: (isBreak?: boolean) => Promise<void>;
  resumeSession: () => Promise<void>;
  endSession: (reason?: string, initiatedBy?: 'child' | 'therapist' | 'system') => Promise<string>;
  clearBreakSuggestion: () => void;
}

export const useSessionStore = create<SessionState>((set, get) => ({
  session: null,
  currentQuestion: null,
  rewards: [],
  lastFeedback: null,
  suggestBreak: false,
  recommendedComplete: false,
  loading: false,
  pendingRequestId: 0,

  async startSession(payload) {
    stopSpeech();
    set({ loading: true, lastFeedback: null, suggestBreak: false, recommendedComplete: false, rewards: [] });
    const res = await api.startSession(payload);
    syncPseudonymousSessionToFirestore(res.session).catch(() => {});
    set({
      session: res.session,
      currentQuestion: res.current_question,
      loading: false,
    });
    return res.session;
  },

  async loadSession(sessionId) {
    set({ loading: true });
    const res = await api.getSession(sessionId);
    set({
      session: res.session,
      currentQuestion: (res.session.current_question as NextQuestionPayload) || null,
      rewards: res.rewards || [],
      loading: false,
    });
  },

  async submitResponse(payload) {
    const { session, pendingRequestId } = get();
    if (!session) return null;
    const reqId = pendingRequestId + 1;
    set({ loading: true, pendingRequestId: reqId });
    const res = await api.submitResponse(session.id, payload);

    // Cancel stale updates if session was stopped/paused while request was in flight
    if (get().pendingRequestId !== reqId) {
      return null;
    }
    if (res.session?.status === 'stopped' || res.session?.status === 'completed') {
      stopSpeech();
      set({ session: res.session, loading: false, currentQuestion: null });
      return res;
    }

    const updatedRewards = res.reward ? [...get().rewards, res.reward] : get().rewards;
    const att = res.recorded_attempt;
    let msg = 'Great trying!';
    if (att?.correctness === 'independent_correct' || att?.correctness === 'assisted_correct') {
      msg = 'Wonderful job! Let’s keep exploring.';
    } else if (att?.correctness === 'incorrect') {
      msg = "Good try! Let's look at this in a different way.";
    } else if (att?.correctness === 'uncertain') {
      msg = "No worries — let's try with picture cards!";
    } else if (att?.correctness === 'skipped') {
      msg = "That's okay! Let's try a fresh activity.";
    }

    set({
      session: res.session,
      currentQuestion: res.next_question ?? get().currentQuestion,
      rewards: updatedRewards,
      suggestBreak: Boolean(res.suggest_break),
      recommendedComplete: Boolean(res.recommended_complete),
      lastFeedback: att
        ? {
            correctness: att.correctness,
            message: msg,
            explanation: att.feedback_explanation || '',
          }
        : null,
      loading: false,
    });
    if (res.session) {
      syncPseudonymousSessionToFirestore(res.session).catch(() => {});
    }
    return res;
  },

  async pauseSession(isBreak = false) {
    stopSpeech();
    const s = get().session;
    if (!s) return;
    const nextReqId = get().pendingRequestId + 1;
    set({ pendingRequestId: nextReqId, loading: true });
    const res = await api.pauseSession(s.id, isBreak);
    set({ session: res.session, suggestBreak: false, loading: false });
  },

  async resumeSession() {
    const s = get().session;
    if (!s) return;
    const res = await api.resumeSession(s.id);
    set({ session: res.session, suggestBreak: false });
  },

  async endSession(reason = 'completed_normally', initiatedBy = 'therapist') {
    stopSpeech();
    const s = get().session;
    if (!s) return '';
    // Increment request ID to invalidate any in-flight AI next-question call
    const nextReqId = get().pendingRequestId + 1;
    set({ pendingRequestId: nextReqId, loading: true });
    const res = await api.endSession(s.id, { stop_reason: reason, initiated_by: initiatedBy });
    set({ session: res.session, currentQuestion: null, loading: false });
    return res.report_id;
  },

  clearBreakSuggestion() {
    set({ suggestBreak: false });
  },
}));
