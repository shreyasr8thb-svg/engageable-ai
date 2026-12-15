import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Coffee, ExternalLink, Film, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { CalmStep3DVideoTheater } from '../../components/CalmStep3DVideoTheater';
import { ChildLearningCurve } from '../../components/ChildLearningCurve';
import { InteractiveTherapyActivityRenderer, SensoryBreakGame } from '../../components/InteractiveTherapyActivities';
import { TherapyCompanion } from '../../components/TherapyCompanion';
import { CALMSTEP_3D_VIDEOS } from '../../data/calmstep3DVideos';
import { evaluateInactivitySupport } from '../../engine/adaptiveEngine';
import { speakText, stopSpeech } from '../../services/speech';
import { useCollabStore } from '../../stores/useCollabStore';

/**
 * Distraction-free Child-Facing Interactive Therapy View (/child & /calmstep/child).
 * Synchronised in real time with Therapist Control View (/therapist/room).
 */
export const ChildTherapyRoomPage: React.FC = () => {
  const {
    children,
    liveSession,
    activityResponses,
    thresholds,
    updateLiveSession,
    tickSessionSecond,
    recordChildActivityResponse,
    triggerSensoryBreak,
    resumeFromSensoryBreak,
  } = useCollabStore();

  const child = children.find((c) => c.id === liveSession.child_id) || children[0];
  const currentAct =
    liveSession.activities[liveSession.current_activity_index] || liveSession.activities[0];

  const [modeTab, setModeTab] = useState<'session' | '3d_stories'>('session');
  const [selectedVideoIdx, setSelectedVideoIdx] = useState(0);
  const idleSecRef = useRef(0);

  useEffect(() => {
    const t = window.setInterval(() => {
      tickSessionSecond();
      idleSecRef.current += 1;
      const hint = evaluateInactivitySupport(idleSecRef.current, liveSession, thresholds);
      if (hint.shouldOfferGentleHint) {
        updateLiveSession(
          {
            automated_hints: liveSession.automated_hints + 1,
            hint_banner: hint.hintText,
          },
          'Offered gentle visual hint after configured processing wait time.'
        );
      }
    }, 1000);
    return () => {
      window.clearInterval(t);
      stopSpeech();
    };
  }, [liveSession.status, liveSession.current_activity_index]);

  const handleChildAnswer = (params: Parameters<typeof recordChildActivityResponse>[0]) => {
    idleSecRef.current = 0;
    recordChildActivityResponse(params);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-lavender-50 to-emerald-50/50 p-4 sm:p-6">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Kid-Friendly Minimal Top Bar */}
        <header className="bg-white/95 rounded-3xl border-2 border-lavender-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-lavender-100 text-lavender-900 text-xs font-extrabold">
              <Sparkles className="w-4 h-4 text-calmteal-600" />
              {child?.first_name ? `${child.first_name}'s Play & Learn Room` : 'Kids Therapy Space'}
            </span>

            <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-extrabold">
              <button
                type="button"
                onClick={() => setModeTab('session')}
                className={`px-3 py-1.5 rounded-lg ${modeTab === 'session' ? 'bg-white text-lavender-800 shadow-xs' : 'text-slate-600'}`}
              >
                Guided Activities
              </button>
              <button
                type="button"
                onClick={() => setModeTab('3d_stories')}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg ${modeTab === '3d_stories' ? 'bg-white text-calmteal-800 shadow-xs' : 'text-slate-600'}`}
              >
                <Film className="w-3.5 h-3.5" />
                Interactive 3D Stories
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !liveSession.audio_enabled;
                updateLiveSession({ audio_enabled: next });
                if (!next) stopSpeech();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl border border-slate-200 bg-white text-xs font-extrabold"
            >
              {liveSession.audio_enabled ? <Volume2 className="w-4 h-4 text-calmteal-600" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
              {liveSession.audio_enabled ? 'Voice On' : 'Muted'}
            </button>

            <button
              type="button"
              onClick={() => triggerSensoryBreak('Child tapped "I Need a Break".')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-amber-100 border-2 border-amber-300 text-amber-950 text-xs font-extrabold hover:bg-amber-200"
            >
              <Coffee className="w-4 h-4" />
              I Need a Break
            </button>

            <Link
              to="/therapist/room"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-2xl bg-slate-900 text-white text-xs font-bold"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Therapist View
            </Link>
          </div>
        </header>

        {/* Visual Progress Dots */}
        {modeTab === 'session' && (
          <div className="flex items-center justify-center gap-2">
            {liveSession.activities.map((a, idx) => (
              <span
                key={a.id}
                className={`h-3 rounded-full transition-all ${
                  idx === liveSession.current_activity_index
                    ? 'w-10 bg-calmteal-500'
                    : idx < liveSession.current_activity_index
                    ? 'w-4 bg-emerald-400'
                    : 'w-4 bg-lavender-200'
                }`}
              />
            ))}
          </div>
        )}

        {/* Animated Companion */}
        <TherapyCompanion
          avatar={liveSession.companion_avatar}
          childName={child?.first_name}
          mood={liveSession.status === 'sensory_break' ? 'break' : 'encourage'}
          message={
            liveSession.status === 'sensory_break'
              ? 'Let us breathe calmly together and take a soft bubble rest.'
              : currentAct?.instructions || `Hello ${child?.first_name || 'friend'}! Let us play together!`
          }
          animationsEnabled={liveSession.animations_enabled}
          onSelectAvatar={(av) => updateLiveSession({ companion_avatar: av })}
          onSpeak={() =>
            currentAct && speakText(currentAct.instructions, liveSession.language, liveSession.voice_speed, true)
          }
        />

        {liveSession.hint_banner && liveSession.status !== 'sensory_break' && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-200 text-center font-child font-extrabold text-amber-900 text-base">
            💡 {liveSession.hint_banner}
          </div>
        )}

        {/* Interactive Stage */}
        {modeTab === '3d_stories' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 justify-center">
              {CALMSTEP_3D_VIDEOS.map((vid, idx) => (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => setSelectedVideoIdx(idx)}
                  className={`px-3.5 py-2 rounded-2xl border-2 text-xs font-extrabold ${
                    selectedVideoIdx === idx
                      ? 'bg-calmteal-600 text-white border-calmteal-600'
                      : 'bg-white border-lavender-200 text-slate-700'
                  }`}
                >
                  {vid.title}
                </button>
              ))}
            </div>
            <CalmStep3DVideoTheater
              video={CALMSTEP_3D_VIDEOS[selectedVideoIdx]}
              isPlaying={true}
              eyeComfortMode={true}
              audioEnabled={liveSession.audio_enabled}
              onChildReact={(label) =>
                handleChildAnswer({
                  activity_type: 'story_3d_video',
                  prompt_text: CALMSTEP_3D_VIDEOS[selectedVideoIdx].title,
                  selected_response: label,
                  is_expected: true,
                  response_time_ms: 1500,
                })
              }
            />
          </div>
        ) : liveSession.status === 'sensory_break' ? (
          <SensoryBreakGame
            animationsEnabled={liveSession.animations_enabled}
            audioEnabled={liveSession.audio_enabled}
            onReturn={resumeFromSensoryBreak}
          />
        ) : (
          <div className="bg-white/95 rounded-3xl border-2 border-lavender-200 p-5 sm:p-7 shadow-xs">
            {currentAct && (
              <InteractiveTherapyActivityRenderer
                activity={currentAct}
                choiceCount={liveSession.choice_count}
                difficultyLevel={liveSession.difficulty_level}
                audioEnabled={liveSession.audio_enabled}
                animationsEnabled={liveSession.animations_enabled}
                language={liveSession.language}
                voiceSpeed={liveSession.voice_speed}
                favoriteAnimal={child?.favorite_animals[0] || 'Ellie Elephant'}
                onRespond={handleChildAnswer}
                onRequestSensoryBreak={triggerSensoryBreak}
                onReturnFromBreak={resumeFromSensoryBreak}
              />
            )}
          </div>
        )}

        {/* Child-Friendly Visual Growing Curve */}
        <ChildLearningCurve
          score={Math.min(100, 30 + activityResponses.length * 10)}
          events={[]}
          totalClimbed={activityResponses.length}
        />
      </div>
    </div>
  );
};
