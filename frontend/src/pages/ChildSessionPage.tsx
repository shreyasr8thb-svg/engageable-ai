import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Coffee,
  Eye,
  Hand,
  HelpCircle,
  Pause,
  Play,
  SkipForward,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ActivityRenderer } from '../activities/ActivityRenderer';
import { BuddyMascot, type BuddyMood, type CharacterAvatar } from '../animations/BuddyMascot';
import { LearningGarden } from '../components/LearningGarden';
import { playGentleChime, speakText, stopSpeech } from '../services/speech';
import { createSessionObserverChannel } from '../services/syncChannel';
import { useAccessibilityStore } from '../stores/useAccessibilityStore';
import { useSessionStore } from '../stores/useSessionStore';
import { t } from '../translations';

export const ChildSessionPage: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const { config } = useAccessibilityStore();
  const {
    session,
    currentQuestion,
    rewards,
    lastFeedback,
    suggestBreak,
    recommendedComplete,
    loading,
    loadSession,
    submitResponse,
    pauseSession,
    resumeSession,
    endSession,
    clearBreakSuggestion,
  } = useSessionStore();

  const [mood, setMood] = useState<BuddyMood>('idle');
  const [avatar, setAvatar] = useState<CharacterAvatar>('buddy');
  const [showHint, setShowHint] = useState(false);
  const [gentleCueVisible, setGentleCueVisible] = useState(false);
  const [voiceUnavailable, setVoiceUnavailable] = useState(false);
  const [showGesture, setShowGesture] = useState(false);
  const [localAudioOn, setLocalAudioOn] = useState(true);
  const questionShownAtRef = useRef<number>(Date.now());
  const observerRef = useRef<ReturnType<typeof createSessionObserverChannel> | null>(null);

  useEffect(() => {
    if (!sessionId) return;
    loadSession(sessionId);

    const ch = createSessionObserverChannel(sessionId, (msg) => {
      if (msg?.type === 'observer_refresh' || msg?.type === 'therapist_override' || msg?.type === 'session_paused' || msg?.type === 'session_resumed') {
        loadSession(sessionId);
      }
      if (msg?.type === 'session_ended') {
        stopSpeech();
        navigate(`/session/${sessionId}/complete`);
      }
    });
    observerRef.current = ch;

    return () => {
      stopSpeech();
      ch.close();
    };
  }, [sessionId]);

  useEffect(() => {
    if (session) {
      setLocalAudioOn(session.audio_enabled);
    }
  }, [session?.audio_enabled]);

  // Speak new question & reset inactivity gentle cue timer
  useEffect(() => {
    if (!currentQuestion || !session || session.status !== 'active') return;
    questionShownAtRef.current = Date.now();
    setShowHint(false);
    setGentleCueVisible(false);

    if (localAudioOn) {
      const res = speakText(
        currentQuestion.spokenInstruction || currentQuestion.questionText,
        session.teaching_language,
        config.voice_speed,
        true,
        () => setMood('speaking'),
        () => setMood('idle')
      );
      setVoiceUnavailable(!res.voiceAvailableForLanguage);
    }

    const waitMs = Math.max(8000, (config.processing_time_seconds || 15) * 1000);
    const timer = window.setTimeout(() => {
      setGentleCueVisible(true);
    }, waitMs);

    return () => {
      window.clearTimeout(timer);
      stopSpeech();
    };
  }, [currentQuestion?.questionId, session?.status, localAudioOn]);

  const dict = t(session?.teaching_language || 'en');

  const handleAnswer = async (value: string, method = 'touch', extra: Record<string, any> = {}) => {
    if (!currentQuestion || !session || loading) return;
    stopSpeech();

    if (value === 'break') {
      await pauseSession(true);
      observerRef.current?.publish({ type: 'session_paused' });
      return;
    }
    if (value === 'stop') {
      await handleStop('child');
      return;
    }

    const elapsed = Math.max(300, Date.now() - questionShownAtRef.current);
    setMood('thinking');
    const res = await submitResponse({
      question_id: currentQuestion.questionId,
      response_value: value,
      response_method: method,
      response_time_ms: elapsed,
      hint_used: showHint,
      ...extra,
    });

    if (res?.recorded_attempt?.correctness === 'independent_correct' || res?.recorded_attempt?.correctness === 'assisted_correct') {
      setMood('celebration');
      playGentleChime(config.sound_effects && localAudioOn);
    } else {
      setMood('encouragement');
    }
    observerRef.current?.publish({ type: 'session_updated' });
  };

  const handleRepeatAudio = () => {
    if (!currentQuestion || !session) return;
    const res = speakText(
      currentQuestion.spokenInstruction || currentQuestion.questionText,
      session.teaching_language,
      config.voice_speed,
      true,
      () => setMood('speaking'),
      () => setMood('idle')
    );
    setVoiceUnavailable(!res.voiceAvailableForLanguage);
  };

  const handleSkip = () => {
    if (!currentQuestion) return;
    handleAnswer('skipped', 'none', { outcome_override: 'skipped' });
  };

  const handleStop = async (initiatedBy: 'child' | 'therapist' = 'child') => {
    stopSpeech();
    await endSession(initiatedBy === 'child' ? 'child_requested_stop' : 'therapist_stopped', initiatedBy);
    observerRef.current?.publish({ type: 'session_ended' });
    navigate(`/session/${sessionId}/complete`);
  };

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-lavender-50 dark:bg-slate-900">
        <p className="font-child text-xl text-slate-600">Preparing Buddy&apos;s learning space...</p>
      </div>
    );
  }

  // Calming Break Screen
  if (session.status === 'break' || session.status === 'paused') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-calmteal-50 to-lavender-50 dark:from-slate-900 dark:to-slate-950 flex flex-col items-center justify-center p-6 text-center space-y-6">
        <BuddyMascot
          mood="break"
          avatar={avatar}
          enabled={session.mascot_enabled && config.mascot_enabled}
          reducedMotion={config.reduced_motion}
          message={dict.breakMessage}
        />
        <div className="flex flex-wrap justify-center gap-4 pt-4">
          <button
            type="button"
            onClick={async () => {
              await resumeSession();
              observerRef.current?.publish({ type: 'session_resumed' });
            }}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-calmteal-600 text-white font-bold text-lg hover:bg-calmteal-700 shadow-md"
          >
            <Play className="w-5 h-5" />
            {dict.resumeLearning}
          </button>
          <button
            type="button"
            onClick={() => handleStop('therapist')}
            className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-200"
          >
            <Square className="w-5 h-5" />
            {dict.finishSession}
          </button>
        </div>
      </div>
    );
  }

  const textSizeClass =
    config.text_size === 'xl' ? 'text-2xl sm:text-3xl' : config.text_size === 'large' ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl';

  return (
    <div className="relative overflow-hidden min-h-screen bg-gradient-to-b from-sky-50 via-lavender-50/70 to-emerald-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex flex-col justify-between p-4 sm:p-6">
      {/* Gentle Sensory-Friendly Storybook Sky & Hills Backdrop */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden opacity-60 dark:opacity-20" aria-hidden="true">
        <svg viewBox="0 0 1200 220" className="w-full h-full preserve-3d">
          <circle cx="110" cy="64" r="34" fill="#FEF08A" />
          <path d="M180 90 Q205 60 240 82 Q270 65 290 92 Z" fill="#FFFFFF" />
          <path d="M880 78 Q910 48 948 70 Q985 52 1010 80 Z" fill="#FFFFFF" />
          <circle cx="620" cy="45" r="8" fill="#C4B5FD" />
          <circle cx="1080" cy="54" r="10" fill="#99F6E4" />
        </svg>
      </div>
      {/* Top Safe Controls Bar */}
      <header className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-2 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1.5 rounded-full bg-white dark:bg-slate-800 border border-lavender-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
            Step {session.current_question_index} &bull; Difficulty {session.current_difficulty}
          </span>
          <span
            className={`px-3 py-1.5 rounded-full text-xs font-bold ${
              currentQuestion?.generationSource === 'grok_ai'
                ? 'bg-emerald-100 text-emerald-800'
                : currentQuestion?.generationSource === 'gemini_ai'
                ? 'bg-blue-100 text-blue-800'
                : 'bg-lavender-100 text-lavender-800'
            }`}
          >
            {currentQuestion?.generationSource === 'grok_ai'
              ? 'Grok AI Adaptive'
              : currentQuestion?.generationSource === 'gemini_ai'
              ? 'Gemini AI Adaptive'
              : 'Offline Adaptive Mode'}
          </span>
          {currentQuestion?.fallbackUsed && (
            <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
              Safe Offline Fallback Active
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !localAudioOn;
              setLocalAudioOn(next);
              if (!next) stopSpeech();
            }}
            aria-label="Toggle voice audio"
            className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50"
          >
            {localAudioOn ? <Volume2 className="w-5 h-5 text-calmteal-600" /> : <VolumeX className="w-5 h-5 text-slate-400" />}
          </button>

          <button
            type="button"
            onClick={() => setShowGesture((g) => !g)}
            aria-label="Toggle optional gesture input"
            className={`p-2.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 ${
              showGesture
                ? 'bg-lavender-600 text-white border-lavender-600'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Hand className="w-4 h-4" />
            <span className="hidden sm:inline">Gesture</span>
          </button>

          <Link
            to={`/observer/${session.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50"
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">Observer</span>
          </Link>

          <button
            type="button"
            onClick={async () => {
              await pauseSession(true);
              observerRef.current?.publish({ type: 'session_paused' });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-100 text-amber-900 font-bold text-xs sm:text-sm hover:bg-amber-200"
          >
            <Coffee className="w-4 h-4" />
            {dict.takeBreak}
          </button>

          <button
            type="button"
            onClick={() => handleStop('child')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 text-white font-bold text-xs sm:text-sm hover:bg-rose-700"
          >
            <Square className="w-4 h-4" />
            {dict.stopSession}
          </button>
        </div>
      </header>

      {/* Main Interactive Workspace */}
      <main className="max-w-5xl w-full mx-auto flex-1 flex flex-col justify-center space-y-6 py-2">
        {/* Language Voice Warning (Never silently substitutes) */}
        {voiceUnavailable && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2 text-xs text-amber-800 text-center">
            {dict.voiceUnavailableNotice}
          </div>
        )}

        {/* Buddy Companion + Question Prompt */}
        <div className="flex flex-col items-center text-center space-y-4">
          <BuddyMascot
            mood={mood}
            avatar={avatar}
            onSelectAvatar={setAvatar}
            enabled={session.mascot_enabled && config.mascot_enabled}
            reducedMotion={config.reduced_motion}
            message={lastFeedback ? lastFeedback.message : dict.helloBuddy}
          />

          {currentQuestion && (
            <div className="bg-white dark:bg-slate-800 rounded-3xl border-2 border-lavender-200 dark:border-slate-700 px-6 py-5 shadow-sm max-w-3xl w-full space-y-2">
              <h1 className={`font-child font-extrabold text-slate-900 dark:text-white ${textSizeClass}`}>
                {currentQuestion.questionText}
              </h1>
              {currentQuestion.assistanceLevel > 0 && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-calmteal-50 dark:bg-calmteal-950/40 text-calmteal-700 dark:text-calmteal-300 text-xs font-semibold">
                  Support Level {currentQuestion.assistanceLevel}: {currentQuestion.adaptationStrategy.replace(/_/g, ' ')}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Optional Gentle Processing Cue or Suggested Break */}
        {(gentleCueVisible || suggestBreak) && (
          <div className="max-w-2xl mx-auto w-full rounded-2xl bg-calmteal-50 dark:bg-calmteal-950/40 border border-calmteal-200 dark:border-calmteal-800 p-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold text-calmteal-900 dark:text-calmteal-100">
              {suggestBreak
                ? 'Would you like a gentle rest or a short hint?'
                : `${dict.takeYourTime} Would you like to hear the question again or see a hint?`}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 text-xs font-bold border border-calmteal-300"
              >
                Show Hint
              </button>
              <button
                type="button"
                onClick={async () => {
                  clearBreakSuggestion();
                  await pauseSession(true);
                }}
                className="px-3 py-1.5 rounded-xl bg-calmteal-600 text-white text-xs font-bold"
              >
                {dict.takeBreak}
              </button>
            </div>
          </div>
        )}

        {/* Hint Box */}
        {showHint && currentQuestion?.hint && (
          <div className="max-w-2xl mx-auto w-full rounded-2xl bg-lavender-100 dark:bg-lavender-950/50 border border-lavender-300 dark:border-lavender-700 p-4 text-center">
            <p className="font-child font-bold text-lavender-900 dark:text-lavender-200">{currentQuestion.hint}</p>
          </div>
        )}

        {/* Active Educational Activity Component */}
        {currentQuestion && (
          <ActivityRenderer
            question={currentQuestion}
            language={session.teaching_language}
            largeTargets={config.large_targets}
            voiceSpeed={config.voice_speed}
            audioEnabled={localAudioOn}
            showGestureControl={showGesture}
            onAnswer={handleAnswer}
            disabled={loading}
          />
        )}

        {/* Supportive Action Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleRepeatAudio}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white dark:bg-slate-800 border-2 border-lavender-200 dark:border-slate-700 font-bold text-sm hover:border-lavender-400"
          >
            <Volume2 className="w-4 h-4 text-lavender-600" />
            {dict.repeatAudio}
          </button>

          <button
            type="button"
            onClick={() => {
              setShowHint(true);
              if (currentQuestion?.hint && localAudioOn) {
                speakText(currentQuestion.hint, session.teaching_language, config.voice_speed, true);
              }
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white dark:bg-slate-800 border-2 border-calmteal-200 dark:border-slate-700 font-bold text-sm hover:border-calmteal-400"
          >
            <HelpCircle className="w-4 h-4 text-calmteal-600" />
            {dict.needHelp}
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 font-semibold text-sm text-slate-600 dark:text-slate-300"
          >
            <SkipForward className="w-4 h-4" />
            {dict.skipActivity}
          </button>

          {recommendedComplete && (
            <button
              type="button"
              onClick={() => handleStop('therapist')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-lavender-600 to-calmteal-600 text-white font-bold text-sm shadow-md"
            >
              <Pause className="w-4 h-4" />
              {dict.finishSession}
            </button>
          )}
        </div>
      </main>

      {/* Bottom Learning Garden */}
      <footer className="max-w-5xl w-full mx-auto pt-4 relative z-10">
        <LearningGarden
          rewards={rewards}
          enabled={session.rewards_enabled && config.rewards_enabled}
          title={dict.learningGarden}
          reducedMotion={config.reduced_motion}
        />
      </footer>
    </div>
  );
};
