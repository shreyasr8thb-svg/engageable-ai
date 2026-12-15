import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Coffee, ExternalLink, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { BuddyMascot, type CharacterAvatar } from '../animations/BuddyMascot';
import { CalmStepStage3D } from '../components/CalmStepStage3D';
import { ChildLearningCurve } from '../components/ChildLearningCurve';
import { WebcamInterestTracker } from '../components/WebcamInterestTracker';
import { playGentleChime, speakText, stopSpeech } from '../services/speech';
import { useAccessibilityStore } from '../stores/useAccessibilityStore';
import { useCalmStepStore } from '../stores/useCalmStepStore';

/**
 * Separate Child 3D Learning Dashboard (/child).
 * Pairs interactive 3D cause-and-effect scenes, kid animated friends,
 * local webcam interaction interest tracking, and a child-friendly Learning Hill.
 */
export const CalmStepChildPage: React.FC = () => {
  const { config } = useAccessibilityStore();
  const {
    activeActivity,
    adaptationMode,
    reactionTriggered,
    reactionMessage,
    resetSecondsLeft,
    learningCurveScore,
    events,
    logResponse,
    tickSecond,
    setWebcamTelemetry,
    triggerCalmReset,
    setAdaptationMode,
  } = useCalmStepStore();

  const [avatar, setAvatar] = useState<CharacterAvatar>('pip');
  const [audioOn, setAudioOn] = useState(true);

  useEffect(() => {
    const timer = window.setInterval(() => tickSecond(), 1000);
    return () => {
      window.clearInterval(timer);
      stopSpeech();
    };
  }, [tickSecond]);

  // Read prompt aloud softly or play breathing guidance during Calm Reset
  useEffect(() => {
    if (!audioOn) return;
    if (adaptationMode === 'calm_reset') {
      speakText(
        'Let us rest our eyes and take slow, gentle breaths with the glowing lantern.',
        'en',
        0.88,
        true
      );
      return;
    }
    speakText(activeActivity.promptText, 'en', config.voice_speed, true);
  }, [activeActivity.id, adaptationMode, audioOn]);

  const displayedOptions =
    adaptationMode === 'simplified' ? activeActivity.simplifiedOptions : activeActivity.options;

  const handleOptionTap = (optId: string, isTarget: boolean) => {
    if (adaptationMode === 'calm_reset') return;
    playGentleChime(audioOn);
    if (isTarget) {
      logResponse(adaptationMode === 'visual_cue_zoom' ? 'with_cue' : 'independent', optId);
    } else {
      logResponse('with_prompt', optId);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-lavender-50 to-emerald-50/40 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-4 sm:p-6">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Clean, Spacious Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 dark:border-slate-700 px-4 py-3 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lavender-100 text-lavender-800 text-xs font-extrabold">
              <Sparkles className="w-3.5 h-3.5" />
              CalmStep 3D Child Stage
            </span>
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
              {activeActivity.category} &bull; #{activeActivity.number}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !audioOn;
                setAudioOn(next);
                if (!next) stopSpeech();
              }}
              aria-label="Toggle voice read-aloud"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
            >
              {audioOn ? <Volume2 className="w-4 h-4 text-calmteal-600" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
              <span>{audioOn ? 'Voice On' : 'Muted'}</span>
            </button>

            <button
              type="button"
              onClick={() => triggerCalmReset('Child tapped Take a Calm Breath.')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-calmteal-100 text-calmteal-900 text-xs font-extrabold hover:bg-calmteal-200"
            >
              <Coffee className="w-4 h-4" />
              Calm Breath
            </button>

            <Link
              to="/therapist"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-lavender-700 text-white text-xs font-bold hover:opacity-90"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Therapist Co-Pilot
            </Link>
          </div>
        </header>

        {/* Interactive Three.js 3D Stage */}
        <CalmStepStage3D
          sceneType={activeActivity.sceneType}
          adaptationMode={adaptationMode}
          reaction={reactionTriggered}
          resetSecondsLeft={resetSecondsLeft}
          reducedMotion={config.reduced_motion}
        />

        {/* Kid Animated Friend + Prompt Card */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl border-2 border-lavender-200 dark:border-slate-700 p-5 shadow-sm space-y-4">
          <BuddyMascot
            mood={
              adaptationMode === 'calm_reset'
                ? 'break'
                : reactionTriggered
                ? 'celebration'
                : 'encouragement'
            }
            avatar={avatar}
            onSelectAvatar={setAvatar}
            reducedMotion={config.reduced_motion}
            message={
              adaptationMode === 'calm_reset'
                ? `Breathe in slowly... breathe out gently (${resetSecondsLeft}s)`
                : reactionMessage || activeActivity.promptText
            }
          />

          {adaptationMode === 'visual_cue_zoom' && (
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 px-4 py-2.5 text-center text-sm font-bold text-amber-900 dark:text-amber-200">
              Helpful Visual Clue: {activeActivity.cueHint}
            </div>
          )}

          {/* Large, Accessible Answer Targets */}
          {adaptationMode === 'calm_reset' ? (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setAdaptationMode('simplified', 'Child ready to continue after calm breath.')}
                className="px-7 py-4 rounded-2xl bg-calmteal-600 text-white font-extrabold text-lg hover:bg-calmteal-700 shadow-sm"
              >
                I Feel Calm &amp; Ready
              </button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 ${
                displayedOptions.length === 2 ? 'sm:grid-cols-2 max-w-2xl mx-auto' : 'sm:grid-cols-3'
              } gap-4 pt-1`}
            >
              {displayedOptions.map((opt, idx) => {
                const highlightCue = adaptationMode === 'visual_cue_zoom' && opt.isTarget;
                const dimNonTarget = adaptationMode === 'visual_cue_zoom' && !opt.isTarget;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleOptionTap(opt.id, opt.isTarget)}
                    className={`min-h-[92px] px-5 py-4 rounded-2xl border-2 font-child text-lg sm:text-xl font-extrabold transition-colors text-center ${
                      highlightCue
                        ? 'bg-calmteal-50 dark:bg-calmteal-950/50 border-calmteal-600 text-calmteal-900 dark:text-calmteal-100 ring-4 ring-calmteal-200'
                        : dimNonTarget
                        ? 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-400 opacity-65'
                        : 'bg-lavender-50/60 dark:bg-slate-900 border-lavender-300 dark:border-slate-700 text-slate-900 dark:text-white hover:bg-lavender-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Choice {idx + 1}
                    </span>
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Child-Friendly Visual Learning Curve + Local Webcam Interest Tracker */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-6">
            <ChildLearningCurve score={learningCurveScore} events={events} />
          </div>
          <div className="lg:col-span-6">
            <WebcamInterestTracker
              onTelemetry={setWebcamTelemetry}
              onAttentionDip={() => triggerCalmReset('Webcam detected attention dip — launching 15-second 3D Calm Reset.')}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
