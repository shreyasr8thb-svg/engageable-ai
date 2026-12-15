import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrainCircuit, CheckCircle2, Filter, ShieldAlert } from 'lucide-react';
import { TherapistLayout } from '../../layouts/TherapistLayout';
import { useCollabStore } from '../../stores/useCollabStore';

export const TherapistObservationsPage: React.FC = () => {
  const {
    currentUser,
    children,
    connections,
    observations,
    reviewHomeObservation,
  } = useCollabStore();
  const navigate = useNavigate();

  const approvedIds = connections
    .filter((c) => c.therapist_id === currentUser?.id && c.status === 'approved')
    .map((c) => c.child_id);

  const visibleObs = observations.filter(
    (o) => o.therapist_id === currentUser?.id && approvedIds.includes(o.child_id)
  );

  const [childFilter, setChildFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [activityFilter, setActivityFilter] = useState('');
  const [noteMap, setNoteMap] = useState<Record<string, string>>({});
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});

  const filtered = visibleObs.filter((o) => {
    if (childFilter !== 'all' && o.child_id !== childFilter) return false;
    if (dateFilter && !o.observed_at.startsWith(dateFilter)) return false;
    if (
      activityFilter &&
      !`${o.activities_performed} ${o.difficulties_experienced} ${o.additional_notes}`
        .toLowerCase()
        .includes(activityFilter.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <TherapistLayout
      title="Home Observations Review"
      subtitle="Review parent-submitted home behavior notes, media, and use themes to plan tailored therapy sessions."
    >
      <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2 font-semibold">
        <ShieldAlert className="w-4 h-4 shrink-0" />
        Non-Diagnostic Boundary: Photos, videos, and parent observations inform teaching themes only and never automatically diagnose conditions.
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 p-4 flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-600">
          <Filter className="w-4 h-4 text-lavender-600" /> Filter:
        </span>
        <select
          value={childFilter}
          onChange={(e) => setChildFilter(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold"
        >
          <option value="all">All Connected Children</option>
          {children
            .filter((c) => approvedIds.includes(c.id))
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.first_name}
              </option>
            ))}
        </select>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs"
        />
        <input
          type="text"
          value={activityFilter}
          onChange={(e) => setActivityFilter(e.target.value)}
          placeholder="Keyword (e.g., sharing, elephant)..."
          className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl border border-slate-300 text-xs"
        />
      </div>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border p-8 text-center text-sm text-slate-500">
            No matching observations found for connected patients.
          </div>
        ) : (
          filtered.map((obs) => {
            const child = children.find((c) => c.id === obs.child_id);
            return (
              <div key={obs.id} className="bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-slate-900 dark:text-white">
                      {child?.first_name || 'Child'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-lavender-100 text-lavender-900 text-[11px] font-bold capitalize">
                      Mood: {obs.mood}
                    </span>
                    {obs.reviewed_by_therapist && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                        <CheckCircle2 className="w-3 h-3" /> Reviewed
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(obs.observed_at).toLocaleString()}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                  {obs.activities_performed && <div className="p-2.5 rounded-xl bg-slate-50"><strong>Activities:</strong> {obs.activities_performed}</div>}
                  {obs.communication_behavior && <div className="p-2.5 rounded-xl bg-slate-50"><strong>Communication:</strong> {obs.communication_behavior}</div>}
                  {obs.social_interactions && <div className="p-2.5 rounded-xl bg-slate-50"><strong>Social:</strong> {obs.social_interactions}</div>}
                  {obs.difficulties_experienced && <div className="p-2.5 rounded-xl bg-amber-50 text-amber-900"><strong>Difficulties:</strong> {obs.difficulties_experienced}</div>}
                  {obs.positive_improvements && <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-900"><strong>Wins:</strong> {obs.positive_improvements}</div>}
                  {obs.discomfort_situations && <div className="p-2.5 rounded-xl bg-rose-50 text-rose-900"><strong>Discomfort:</strong> {obs.discomfort_situations}</div>}
                </div>

                {obs.media.length > 0 && (
                  <div className="flex flex-wrap gap-3">
                    {obs.media.map((m) =>
                      m.media_type === 'image' && m.signed_url ? (
                        <img key={m.id} src={m.signed_url} alt={m.file_name} className="h-32 rounded-xl object-cover border" />
                      ) : m.media_type === 'video' && m.signed_url ? (
                        <video key={m.id} src={m.signed_url} controls className="h-32 rounded-xl border" />
                      ) : m.media_type === 'audio' && m.signed_url ? (
                        <audio key={m.id} src={m.signed_url} controls />
                      ) : null
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <input
                    type="text"
                    value={noteMap[obs.id] ?? obs.therapist_notes}
                    onChange={(e) => setNoteMap((m) => ({ ...m, [obs.id]: e.target.value }))}
                    placeholder="Private therapist notes (interests / difficulties observed)..."
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <input
                    type="text"
                    value={replyMap[obs.id] ?? obs.therapist_reply}
                    onChange={(e) => setReplyMap((m) => ({ ...m, [obs.id]: e.target.value }))}
                    placeholder="Encouraging reply visible to parent..."
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      reviewHomeObservation(
                        obs.id,
                        noteMap[obs.id] ?? obs.therapist_notes,
                        replyMap[obs.id] ?? obs.therapist_reply,
                        false
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                  >
                    Mark Reviewed &amp; Send Reply
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      reviewHomeObservation(
                        obs.id,
                        noteMap[obs.id] ?? obs.therapist_notes,
                        replyMap[obs.id] ?? obs.therapist_reply,
                        true
                      );
                      navigate(`/therapist/planner?child=${obs.child_id}&obs=${obs.id}`);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-lavender-600 text-white text-xs font-bold hover:bg-lavender-700"
                  >
                    <BrainCircuit className="w-3.5 h-3.5" />
                    Use in Session Planner
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </TherapistLayout>
  );
};
