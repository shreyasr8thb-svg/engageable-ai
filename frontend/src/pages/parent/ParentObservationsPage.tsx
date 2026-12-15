import React, { useState } from 'react';
import { CheckCircle2, Image, Mic, MicOff, Send, Video } from 'lucide-react';
import { ParentLayout } from '../../layouts/ParentLayout';
import { useCollabStore } from '../../stores/useCollabStore';

const MOODS = ['happy', 'calm', 'playful', 'tired', 'frustrated', 'anxious'];

export const ParentObservationsPage: React.FC = () => {
  const {
    currentUser,
    children,
    connections,
    therapists,
    observations,
    submitHomeObservation,
  } = useCollabStore();

  const child = children.find((c) => c.parent_id === currentUser?.id) || children[0];
  const approvedConns = connections.filter(
    (c) => c.child_id === child?.id && c.status === 'approved'
  );
  const connectedTherapists = therapists.filter((t) =>
    approvedConns.some((c) => c.therapist_id === t.id)
  );

  const [therapistId, setTherapistId] = useState(
    connectedTherapists[0]?.id || therapists[0]?.id || ''
  );
  const [observedAt, setObservedAt] = useState(() => new Date().toISOString().slice(0, 16));
  const [mood, setMood] = useState('happy');
  const [activitiesPerformed, setActivitiesPerformed] = useState('');
  const [eatingHabits, setEatingHabits] = useState('');
  const [sleepingHabits, setSleepingHabits] = useState('');
  const [communicationBehavior, setCommunicationBehavior] = useState('');
  const [socialInteractions, setSocialInteractions] = useState('');
  const [emotionalResponses, setEmotionalResponses] = useState('');
  const [difficultiesExperienced, setDifficultiesExperienced] = useState('');
  const [positiveImprovements, setPositiveImprovements] = useState('');
  const [discomfortSituations, setDiscomfortSituations] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [listening, setListening] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  const handleVoiceToText = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setSubmittedMsg('Browser speech recognition is unavailable here; please type or attach a voice file.');
      return;
    }
    const rec = new SR();
    rec.lang = 'en-IN';
    rec.interimResults = false;
    setListening(true);
    rec.onresult = (ev: any) => {
      const transcript = ev.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setAdditionalNotes((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
      setListening(false);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!child || !therapistId) return;

    await submitHomeObservation(
      {
        child_id: child.id,
        parent_id: currentUser?.id || child.parent_id,
        therapist_id: therapistId,
        observed_at: new Date(observedAt).toISOString(),
        mood,
        activities_performed: activitiesPerformed,
        eating_habits: eatingHabits,
        sleeping_habits: sleepingHabits,
        communication_behavior: communicationBehavior,
        social_interactions: socialInteractions,
        emotional_responses: emotionalResponses,
        difficulties_experienced: difficultiesExperienced,
        positive_improvements: positiveImprovements,
        discomfort_situations: discomfortSituations,
        additional_notes: additionalNotes,
      },
      files
    );

    setActivitiesPerformed('');
    setEatingHabits('');
    setSleepingHabits('');
    setCommunicationBehavior('');
    setSocialInteractions('');
    setEmotionalResponses('');
    setDifficultiesExperienced('');
    setPositiveImprovements('');
    setDiscomfortSituations('');
    setAdditionalNotes('');
    setFiles([]);
    setSubmittedMsg('Observation saved & shared immediately with your connected therapist!');
    window.setTimeout(() => setSubmittedMsg(null), 4000);
  };

  const myObs = observations
    .filter((o) => o.child_id === child?.id)
    .sort((a, b) => b.observed_at.localeCompare(a.observed_at));

  return (
    <ParentLayout
      title="Daily Home Observations"
      subtitle="Share how your child interacted, ate, slept, and felt at home so your therapist can tailor each session."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 dark:border-slate-700 p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Send to Therapist</label>
              <select
                value={therapistId}
                onChange={(e) => setTherapistId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
              >
                {(connectedTherapists.length ? connectedTherapists : therapists).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.full_name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Date &amp; Time</label>
              <input
                type="datetime-local"
                value={observedAt}
                onChange={(e) => setObservedAt(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Child&rsquo;s Mood</label>
            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMood(m)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold capitalize border-2 ${
                    mood === m ? 'border-calmteal-500 bg-calmteal-50 text-calmteal-900' : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Activities Performed</label>
              <input
                type="text"
                value={activitiesPerformed}
                onChange={(e) => setActivitiesPerformed(e.target.value)}
                placeholder="Played with animal puzzles..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Eating Habits</label>
              <input
                type="text"
                value={eatingHabits}
                onChange={(e) => setEatingHabits(e.target.value)}
                placeholder="Ate lunch calmly..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Sleeping Habits</label>
              <input
                type="text"
                value={sleepingHabits}
                onChange={(e) => setSleepingHabits(e.target.value)}
                placeholder="Slept 9 hours peacefully..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Communication Behaviour</label>
              <input
                type="text"
                value={communicationBehavior}
                onChange={(e) => setCommunicationBehavior(e.target.value)}
                placeholder="Used picture cards / vocalised..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Social Interactions</label>
              <input
                type="text"
                value={socialInteractions}
                onChange={(e) => setSocialInteractions(e.target.value)}
                placeholder="Shared toy train / greeted sibling..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Emotional Responses</label>
              <input
                type="text"
                value={emotionalResponses}
                onChange={(e) => setEmotionalResponses(e.target.value)}
                placeholder="Smiled at elephant song..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Difficulties Experienced</label>
              <input
                type="text"
                value={difficultiesExperienced}
                onChange={(e) => setDifficultiesExperienced(e.target.value)}
                placeholder="Difficulty waiting for turn..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Positive Improvements</label>
              <input
                type="text"
                value={positiveImprovements}
                onChange={(e) => setPositiveImprovements(e.target.value)}
                placeholder="Asked for water independently..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Situations That Caused Discomfort</label>
            <input
              type="text"
              value={discomfortSituations}
              onChange={(e) => setDiscomfortSituations(e.target.value)}
              placeholder="Sudden loud noises, crowded store..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700">Additional Observations</label>
              <button
                type="button"
                onClick={handleVoiceToText}
                className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg border ${
                  listening ? 'bg-rose-50 border-rose-300 text-rose-700' : 'bg-lavender-50 border-lavender-200 text-lavender-800'
                }`}
              >
                {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                {listening ? 'Listening...' : 'Voice-to-Text Note'}
              </button>
            </div>
            <textarea
              rows={3}
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
              placeholder="Optional voice-to-text or written summary..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Voice-to-text uses optional browser speech recognition only when clicked and stores no raw audio unless you upload a recording below.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-lavender-50/70 border border-lavender-200 space-y-2">
            <label className="block text-xs font-bold text-lavender-900">
              Attach Photos, Short Videos, or Voice Recordings (Private Signed Storage)
            </label>
            <input
              type="file"
              multiple
              accept="image/*,video/*,audio/*"
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
              className="text-xs"
            />
            {files.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {files.map((f, i) => (
                  <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border text-[11px] font-semibold">
                    {f.type.startsWith('video') ? <Video className="w-3 h-3" /> : <Image className="w-3 h-3" />}
                    {f.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          {submittedMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              {submittedMsg}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-calmteal-600 text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-calmteal-700"
          >
            <Send className="w-4 h-4" />
            Submit Daily Observation
          </button>
        </form>

        {/* Chronological Timeline */}
        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            Previous Submissions Timeline ({myObs.length})
          </h2>
          {myObs.map((obs) => (
            <div key={obs.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 dark:border-slate-700 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-lavender-100 text-lavender-900 text-[11px] font-bold capitalize">
                  Mood: {obs.mood}
                </span>
                <span className="text-[11px] text-slate-400">
                  {new Date(obs.observed_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              </div>
              {obs.activities_performed && <p className="text-xs font-semibold text-slate-800">Activities: {obs.activities_performed}</p>}
              {obs.positive_improvements && <p className="text-xs text-emerald-700">Wins: {obs.positive_improvements}</p>}
              {obs.difficulties_experienced && <p className="text-xs text-amber-800">Difficulties: {obs.difficulties_experienced}</p>}
              {obs.additional_notes && <p className="text-xs text-slate-600">{obs.additional_notes}</p>}

              {obs.media.length > 0 && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {obs.media.map((m) =>
                    m.media_type === 'image' && m.signed_url ? (
                      <img key={m.id} src={m.signed_url} alt={m.file_name} className="rounded-xl h-24 w-full object-cover" />
                    ) : m.media_type === 'video' && m.signed_url ? (
                      <video key={m.id} src={m.signed_url} controls className="rounded-xl h-24 w-full" />
                    ) : (
                      <div key={m.id} className="p-2 rounded-xl bg-slate-100 text-[11px] font-semibold">
                        {m.file_name}
                      </div>
                    )
                  )}
                </div>
              )}

              {obs.reviewed_by_therapist && (
                <div className="p-2.5 rounded-xl bg-calmteal-50 border border-calmteal-200 text-xs space-y-0.5">
                  <div className="font-bold text-calmteal-900">Reviewed by Therapist</div>
                  {obs.therapist_reply && <p className="text-calmteal-800">&ldquo;{obs.therapist_reply}&rdquo;</p>}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </ParentLayout>
  );
};
