import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Activity, Clock, Heart, PlusCircle, Sparkles } from 'lucide-react';
import { TherapistLayout } from '../../layouts/TherapistLayout';
import { useCollabStore } from '../../stores/useCollabStore';

export const TherapistPatientsPage: React.FC = () => {
  const { childId } = useParams<{ childId?: string }>();
  const {
    currentUser,
    children,
    connections,
    observations,
    metrics,
    homeActivities,
    reports,
    assignHomeActivity,
    startTherapySession,
  } = useCollabStore();

  const approvedIds = connections
    .filter((c) => c.therapist_id === currentUser?.id && c.status === 'approved')
    .map((c) => c.child_id);
  const approvedChildren = children.filter((c) => approvedIds.includes(c.id));

  const [selectedId, setSelectedId] = useState(childId || approvedChildren[0]?.id || '');
  const activeChild =
    approvedChildren.find((c) => c.id === selectedId) || approvedChildren[0];

  const [actTitle, setActTitle] = useState('');
  const [actInstructions, setActInstructions] = useState('');
  const [actMins, setActMins] = useState(8);

  if (!activeChild) {
    return (
      <TherapistLayout title="My Patients" subtitle="Only parent-approved connections appear here.">
        <div className="bg-white rounded-2xl border border-lavender-200 p-8 text-center space-y-2">
          <p className="font-bold text-slate-800">No Approved Patients Yet</p>
          <p className="text-sm text-slate-500">
            Accept a parent connection request to inspect child preferences, observations, and history.
          </p>
          <Link to="/therapist/requests" className="inline-block px-4 py-2 rounded-xl bg-lavender-600 text-white text-xs font-bold">
            Review Connection Requests
          </Link>
        </div>
      </TherapistLayout>
    );
  }

  const childObs = observations.filter((o) => o.child_id === activeChild.id);
  const childMetrics = metrics.filter((m) => m.child_id === activeChild.id);
  const childHomeActs = homeActivities.filter((a) => a.child_id === activeChild.id);
  const childReports = reports.filter((r) => r.child_id === activeChild.id);

  // Unified chronological timeline combining parent observations & therapy session records
  const timeline = [
    ...childObs.map((o) => ({
      id: o.id,
      at: o.observed_at,
      kind: 'Home Observation (Parent)',
      title: `Mood: ${o.mood} • ${o.activities_performed || 'Daily update'}`,
      detail: o.difficulties_experienced || o.positive_improvements || o.additional_notes,
      mediaCount: o.media.length,
    })),
    ...childMetrics.map((m) => ({
      id: m.id,
      at: m.recorded_at,
      kind: m.is_baseline ? 'Baseline Session' : 'Therapy Session',
      title: m.session_label,
      detail: `Engagement ${Math.round(m.sustained_engagement_sec / 60)} min • Manual prompts: ${m.manual_therapist_prompts} • Auto hints: ${m.automated_hints}`,
      mediaCount: 0,
    })),
  ].sort((a, b) => b.at.localeCompare(a.at));

  const handleAssignHome = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actTitle.trim()) return;
    assignHomeActivity({
      child_id: activeChild.id,
      title: actTitle.trim(),
      instructions: actInstructions.trim() || 'Practise gently together at home.',
      expected_duration_min: actMins,
      illustration_key: 'home_practice',
      voice_prompt: actInstructions.trim(),
    });
    setActTitle('');
    setActInstructions('');
  };

  return (
    <TherapistLayout
      title="Patient Workspace"
      subtitle="Approved child profiles, home observations, unified timeline & home activity assignments."
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {approvedChildren.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setSelectedId(ch.id)}
              className={`px-4 py-2 rounded-xl border text-xs font-extrabold ${
                activeChild.id === ch.id
                  ? 'bg-lavender-600 text-white border-lavender-600'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              {ch.first_name} ({ch.age_years}y)
            </button>
          ))}
        </div>

        <Link
          to="/therapist/room"
          onClick={() => startTherapySession(activeChild.id)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-calmteal-600 text-white text-xs font-bold"
        >
          <Activity className="w-4 h-4" />
          Launch Therapy Room for {activeChild.first_name}
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile + Preferences + Assign Home Activity */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-6 space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Heart className="w-5 h-5 text-calmteal-600" />
              {activeChild.first_name} • Age {activeChild.age_years}
            </h2>
            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <div><strong>Language:</strong> {activeChild.preferred_language.toUpperCase()}</div>
              <div><strong>Favourite Animals:</strong> {activeChild.favorite_animals.join(', ') || 'None'}</div>
              <div><strong>Favourite Characters:</strong> {activeChild.favorite_characters.join(', ') || 'None'}</div>
              <div><strong>Communication Needs:</strong> {activeChild.communication_preferences || 'Standard visual + audio'}</div>
              <div><strong>Sensory Preferences:</strong> {activeChild.sensory_preferences || 'Calm pastel mode'}</div>
              <div><strong>Known Triggers:</strong> {activeChild.known_triggers || 'None noted'}</div>
              <div><strong>Reported Difficulties:</strong> {activeChild.learning_difficulties || 'None noted'}</div>
            </div>
          </div>

          <form onSubmit={handleAssignHome} className="bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-5 space-y-3">
            <h3 className="font-extrabold text-sm flex items-center gap-1.5">
              <PlusCircle className="w-4 h-4 text-lavender-600" />
              Assign Home Activity to Parent
            </h3>
            <input
              type="text"
              required
              value={actTitle}
              onChange={(e) => setActTitle(e.target.value)}
              placeholder="Activity title (e.g., Mirror Happy & Sad Game)"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <textarea
              rows={2}
              value={actInstructions}
              onChange={(e) => setActInstructions(e.target.value)}
              placeholder="Gentle parent-friendly instructions..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-600">
                Minutes:
                <input
                  type="number"
                  min={2}
                  max={30}
                  value={actMins}
                  onChange={(e) => setActMins(Number(e.target.value))}
                  className="ml-2 w-16 px-2 py-1 rounded-lg border text-xs"
                />
              </label>
              <button type="submit" className="px-4 py-2 rounded-xl bg-lavender-600 text-white text-xs font-bold">
                Assign Home Activity
              </button>
            </div>
          </form>

          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-5 space-y-2">
            <h3 className="font-extrabold text-sm">Assigned Home Activities ({childHomeActs.length})</h3>
            {childHomeActs.map((ha) => (
              <div key={ha.id} className="p-2.5 rounded-xl bg-slate-50 border text-xs flex justify-between">
                <span className="font-semibold">{ha.title}</span>
                <span className="capitalize font-bold text-calmteal-700">{ha.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Unified Chronological Timeline + Reports */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-6 space-y-3">
            <h3 className="font-extrabold text-base flex items-center gap-2">
              <Clock className="w-4 h-4 text-lavender-600" />
              Chronological Care Timeline ({timeline.length})
            </h3>
            <div className="space-y-3">
              {timeline.map((item) => (
                <div key={item.id} className="p-3.5 rounded-2xl bg-lavender-50/40 dark:bg-slate-900 border border-lavender-100 space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-extrabold text-lavender-800">{item.kind}</span>
                    <span className="text-slate-400">{new Date(item.at).toLocaleString()}</span>
                  </div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white">{item.title}</div>
                  {item.detail && <p className="text-xs text-slate-600 dark:text-slate-300">{item.detail}</p>}
                  {item.mediaCount > 0 && (
                    <span className="inline-block text-[11px] font-bold text-calmteal-700">
                      {item.mediaCount} private media file(s) attached
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-6 space-y-2">
            <h3 className="font-extrabold text-sm flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-calmteal-600" /> Progress Reports ({childReports.length})
            </h3>
            {childReports.map((rep) => (
              <div key={rep.id} className="p-3 rounded-xl bg-slate-50 border flex items-center justify-between text-xs">
                <span className="font-bold">{rep.title}</span>
                <span className="uppercase font-extrabold text-emerald-700">{rep.approval_status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </TherapistLayout>
  );
};
