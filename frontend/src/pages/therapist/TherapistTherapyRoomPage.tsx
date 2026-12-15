import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  Camera,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Hand,
  Pause,
  Play,
  Sliders,
  Square,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { InteractiveTherapyActivityRenderer, SensoryBreakGame } from '../../components/InteractiveTherapyActivities';
import { TherapyCompanion } from '../../components/TherapyCompanion';
import { TherapistLayout } from '../../layouts/TherapistLayout';
import { useCollabStore } from '../../stores/useCollabStore';
import type { CompanionAvatar } from '../../types/collab';

export const TherapistTherapyRoomPage: React.FC = () => {
  const {
    children,
    liveSession,
    activityResponses,
    engagementEvents,
    startTherapySession,
    updateLiveSession,
    stepSessionActivity,
    tickSessionSecond,
    recordChildActivityResponse,
    recordManualTherapistPrompt,
    recordTherapistObservation,
    triggerSensoryBreak,
    resumeFromSensoryBreak,
    endSessionAndGenerateDraftReport,
  } = useCollabStore();
  const navigate = useNavigate();

  const child = children.find((c) => c.id === liveSession.child_id) || children[0];
  const currentAct = liveSession.activities[liveSession.current_activity_index] || liveSession.activities[0];

  // Optional WebRTC local camera preview (strictly explicit toggle; zero automatic recording)
  const [teleCamOn, setTeleCamOn] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const t = window.setInterval(() => tickSessionSecond(), 1000);
    return () => window.clearInterval(t);
  }, [tickSessionSecond]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
    };
  }, []);

  const toggleWebRtcPreview = async () => {
    if (teleCamOn) {
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
      setTeleCamOn(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      setTeleCamOn(true);
      window.setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 60);
    } catch {
      setTeleCamOn(false);
    }
  };

  const mins = Math.floor(liveSession.elapsed_seconds / 60);
  const secs = liveSession.elapsed_seconds % 60;

  return (
    <TherapistLayout
      title="Interactive Therapy Room (Therapist Control View)"
      subtitle="Synchronised in real time with the Child Screen — adjust difficulty, cues, breaks & log manual prompts separately."
    >
      {/* Top Status & Quick Action Bar */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="px-3 py-1 rounded-full bg-lavender-100 text-lavender-900 text-xs font-extrabold">
            Child: {child?.first_name} ({child?.age_years}y)
          </span>
          <span className="text-xs font-bold text-slate-600">
            Timer: {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
            Sustained Engagement: {liveSession.sustained_engagement_seconds}s
          </span>
          <span className="px-2.5 py-1 rounded-full bg-sky-100 text-sky-900 text-xs font-bold capitalize">
            Status: {liveSession.status.replace('_', ' ')}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {liveSession.status === 'idle' || liveSession.status === 'ended' ? (
            <button
              type="button"
              onClick={() => child && startTherapySession(child.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-calmteal-600 text-white text-xs font-bold"
            >
              <Play className="w-3.5 h-3.5" /> Start Session
            </button>
          ) : liveSession.status === 'paused' ? (
            <button
              type="button"
              onClick={() => updateLiveSession({ status: 'active' }, 'Therapist resumed session.')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-calmteal-600 text-white text-xs font-bold"
            >
              <Play className="w-3.5 h-3.5" /> Resume
            </button>
          ) : (
            <button
              type="button"
              onClick={() => updateLiveSession({ status: 'paused' }, 'Therapist paused activity.')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold"
            >
              <Pause className="w-3.5 h-3.5" /> Pause
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              endSessionAndGenerateDraftReport();
              navigate('/therapist/reports');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700"
          >
            <Square className="w-3.5 h-3.5" /> End &amp; Draft Report
          </button>

          <Link
            to="/child"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Open Child Full-Screen View
          </Link>
        </div>
      </div>

      {/* Main Split: Controls + Synchronised Live Stage Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Control Console */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-5 space-y-4">
            <h2 className="text-sm font-extrabold flex items-center gap-2">
              <Sliders className="w-4 h-4 text-lavender-600" />
              Playlist &amp; Real-Time Adaptation
            </h2>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => stepSessionActivity(-1)}
                disabled={liveSession.current_activity_index === 0}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border text-xs font-bold disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
              <span className="text-xs font-extrabold text-slate-700">
                Activity {liveSession.current_activity_index + 1} / {liveSession.activities.length}
              </span>
              <button
                type="button"
                onClick={() => stepSessionActivity(1)}
                disabled={liveSession.current_activity_index >= liveSession.activities.length - 1}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-lavender-600 text-white text-xs font-bold disabled:opacity-40"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5 max-h-44 overflow-y-auto">
              {liveSession.activities.map((a, idx) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => stepSessionActivity(idx)}
                  className={`w-full text-left px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between ${
                    idx === liveSession.current_activity_index
                      ? 'bg-lavender-100 border-lavender-400 text-lavender-950 font-extrabold'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <span>{idx + 1}. {a.title}</span>
                  <span className="text-[10px] uppercase">{a.activity_type.replace('_', ' ')}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() =>
                  updateLiveSession(
                    { choice_count: liveSession.choice_count === 3 ? 2 : 3 },
                    'Therapist adjusted visual choice complexity.'
                  )
                }
                className="py-2 px-3 rounded-xl border border-slate-200 hover:bg-slate-50"
              >
                Choices: {liveSession.choice_count} Options
              </button>
              <button
                type="button"
                onClick={() =>
                  updateLiveSession({ audio_enabled: !liveSession.audio_enabled }, 'Toggled voice audio.')
                }
                className="py-2 px-3 rounded-xl border border-slate-200 flex items-center justify-center gap-1"
              >
                {liveSession.audio_enabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                Audio {liveSession.audio_enabled ? 'On' : 'Off'}
              </button>
              <button
                type="button"
                onClick={() =>
                  updateLiveSession({
                    animations_enabled: !liveSession.animations_enabled,
                  })
                }
                className="py-2 px-3 rounded-xl border border-slate-200"
              >
                Animations: {liveSession.animations_enabled ? 'On' : 'Reduced'}
              </button>
              <button
                type="button"
                onClick={() =>
                  liveSession.status === 'sensory_break'
                    ? resumeFromSensoryBreak()
                    : triggerSensoryBreak('Therapist activated gentle sensory break.')
                }
                className="py-2 px-3 rounded-xl bg-calmteal-100 text-calmteal-900 flex items-center justify-center gap-1"
              >
                <Wind className="w-3.5 h-3.5" />
                {liveSession.status === 'sensory_break' ? 'End Break' : 'Sensory Break'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="font-bold text-slate-600 mr-1">Companion:</span>
              {(['elephant', 'rabbit', 'panda', 'teddy'] as CompanionAvatar[]).map((av) => (
                <button
                  key={av}
                  type="button"
                  onClick={() => updateLiveSession({ companion_avatar: av })}
                  className={`px-2.5 py-1 rounded-full capitalize font-bold border ${
                    liveSession.companion_avatar === av ? 'bg-lavender-600 text-white border-lavender-600' : 'bg-white'
                  }`}
                >
                  {av}
                </button>
              ))}
            </div>
          </div>

          {/* Prompting & Observation Counters */}
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold flex items-center gap-1.5">
                <Hand className="w-4 h-4 text-lavender-600" />
                Prompting &amp; Engagement Controls
              </span>
              <span className="text-[11px] font-bold text-slate-500">
                Auto Hints: {liveSession.automated_hints}
              </span>
            </div>

            <button
              type="button"
              onClick={recordManualTherapistPrompt}
              className="w-full py-3 rounded-2xl bg-lavender-600 text-white text-sm font-bold hover:bg-lavender-700"
            >
              +1 Manual Therapist Prompt Recorded ({liveSession.manual_therapist_prompts})
            </button>

            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => recordTherapistObservation('Focused & Smiling')}
                className="py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900"
              >
                Observed: Focused
              </button>
              <button
                type="button"
                onClick={() => recordTherapistObservation('Needs Extra Processing Time')}
                className="py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900"
              >
                Needs Processing Time
              </button>
            </div>

            <textarea
              rows={2}
              value={liveSession.therapist_notes}
              onChange={(e) => updateLiveSession({ therapist_notes: e.target.value })}
              placeholder="Live clinical session notes (saved into post-session report draft)..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          {/* Optional WebRTC Online Video Panel */}
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-calmteal-600" />
                Optional Online Tele-Session Video (WebRTC)
              </span>
              <button
                type="button"
                onClick={toggleWebRtcPreview}
                className="px-3 py-1 rounded-xl bg-slate-900 text-white text-[11px] font-bold"
              >
                {teleCamOn ? 'Stop Camera' : 'Enable Camera'}
              </button>
            </div>
            {teleCamOn ? (
              <video ref={videoRef} autoPlay muted playsInline className="w-full h-36 rounded-2xl object-cover bg-slate-900 -scale-x-100" />
            ) : (
              <p className="text-[11px] text-slate-500">
                Off by default. Camera is never recorded and requires explicit therapist toggle for online video calls.
              </p>
            )}
          </div>
        </div>

        {/* Right: Synchronised Live Activity Preview + Real-Time Responses */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl border-2 border-calmteal-200 p-5 space-y-4">
            <div className="flex items-center justify-between text-xs font-extrabold text-calmteal-800">
              <span className="flex items-center gap-1.5">
                <Activity className="w-4 h-4" />
                Synchronised Child Screen Mirror
              </span>
              <span className="text-slate-500 font-semibold">{liveSession.last_adaptation_reason}</span>
            </div>

            <TherapyCompanion
              avatar={liveSession.companion_avatar}
              childName={child?.first_name}
              mood={liveSession.status === 'sensory_break' ? 'break' : 'encourage'}
              message={currentAct?.instructions || 'Let us explore together!'}
              animationsEnabled={liveSession.animations_enabled}
              compact
            />

            {liveSession.status === 'sensory_break' ? (
              <SensoryBreakGame
                animationsEnabled={liveSession.animations_enabled}
                audioEnabled={liveSession.audio_enabled}
                onReturn={resumeFromSensoryBreak}
              />
            ) : currentAct ? (
              <InteractiveTherapyActivityRenderer
                activity={currentAct}
                choiceCount={liveSession.choice_count}
                difficultyLevel={liveSession.difficulty_level}
                audioEnabled={false}
                animationsEnabled={liveSession.animations_enabled}
                language={liveSession.language}
                voiceSpeed={liveSession.voice_speed}
                favoriteAnimal={child?.favorite_animals[0] || 'Ellie Elephant'}
                onRespond={recordChildActivityResponse}
                onRequestSensoryBreak={triggerSensoryBreak}
                onReturnFromBreak={resumeFromSensoryBreak}
              />
            ) : null}
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-5 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Live Activity Responses &amp; Events ({activityResponses.length + engagementEvents.length})
            </h3>
            <div className="max-h-40 overflow-y-auto space-y-1.5 text-xs">
              {engagementEvents
                .slice()
                .reverse()
                .map((ev) => (
                  <div key={ev.id} className="p-2 rounded-xl bg-slate-50 border flex items-center justify-between">
                    <span className="font-semibold text-slate-800">{ev.label}</span>
                    <span className="text-[10px] uppercase text-slate-400">
                      {ev.source} • {new Date(ev.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </TherapistLayout>
  );
};
