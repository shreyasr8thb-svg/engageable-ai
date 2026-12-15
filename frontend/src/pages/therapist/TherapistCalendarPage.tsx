import React, { useState } from 'react';
import { CalendarDays, Clock, PlusCircle, Video, XCircle } from 'lucide-react';
import { TherapistLayout } from '../../layouts/TherapistLayout';
import { useCollabStore } from '../../stores/useCollabStore';

export const TherapistCalendarPage: React.FC = () => {
  const {
    currentUser,
    children,
    connections,
    appointments,
    scheduleAppointment,
    updateAppointmentStatus,
  } = useCollabStore();

  const approvedIds = connections
    .filter((c) => c.therapist_id === currentUser?.id && c.status === 'approved')
    .map((c) => c.child_id);
  const approvedChildren = children.filter((c) => approvedIds.includes(c.id));

  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');
  const [childId, setChildId] = useState(approvedChildren[0]?.id || children[0]?.id || '');
  const [scheduledStart, setScheduledStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(15, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });
  const [durationMinutes, setDurationMinutes] = useState(40);
  const [mode, setMode] = useState<'in_person' | 'online'>('online');
  const [objectives, setObjectives] = useState('Interactive emotion & turn-taking practice');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const res = scheduleAppointment({
      child_id: childId,
      scheduled_start: new Date(scheduledStart).toISOString(),
      duration_minutes: durationMinutes,
      mode,
      objectives,
    });
    if (!res.ok) {
      setFeedback({ ok: false, text: res.error || 'Could not schedule appointment.' });
      return;
    }
    setFeedback({ ok: true, text: 'Appointment scheduled and connected parent notified!' });
  };

  const myAppts = appointments
    .filter((a) => a.therapist_id === currentUser?.id)
    .sort((a, b) => a.scheduled_start.localeCompare(b.scheduled_start));

  const now = new Date();
  const visibleAppts = myAppts.filter((a) => {
    const dt = new Date(a.scheduled_start);
    if (viewMode === 'day') return dt.toDateString() === now.toDateString();
    if (viewMode === 'week') return Math.abs(dt.getTime() - now.getTime()) <= 7 * 86_400_000;
    return true;
  });

  return (
    <TherapistLayout
      title="Appointment Calendar"
      subtitle="Schedule Day / Week / Month therapy sessions with automatic overlap protection and parent notifications."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSchedule} className="lg:col-span-5 bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-6 space-y-4">
          <h2 className="text-base font-extrabold flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-calmteal-600" />
            Schedule Therapy Session
          </h2>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Child</label>
            <select
              value={childId}
              onChange={(e) => setChildId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
            >
              {(approvedChildren.length ? approvedChildren : children).map((c) => (
                <option key={c.id} value={c.id}>{c.first_name} ({c.age_years}y)</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Date &amp; Start Time</label>
              <input
                type="datetime-local"
                required
                value={scheduledStart}
                onChange={(e) => setScheduledStart(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Duration (mins)</label>
              <input
                type="number"
                min={15}
                max={120}
                step={5}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="flex gap-2">
            {(['online', 'in_person'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`flex-1 py-2 rounded-xl border text-xs font-bold ${
                  mode === m ? 'bg-lavender-600 text-white border-lavender-600' : 'border-slate-300 text-slate-600'
                }`}
              >
                {m === 'online' ? 'Online Tele-Session' : 'In-Person Clinic'}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Session Objectives</label>
            <textarea
              rows={2}
              value={objectives}
              onChange={(e) => setObjectives(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          {feedback && (
            <div
              className={`p-3 rounded-xl text-xs font-bold ${
                feedback.ok
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border border-rose-200 text-rose-800'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <button type="submit" className="w-full py-3 rounded-2xl bg-calmteal-600 text-white text-sm font-bold hover:bg-calmteal-700">
            Save Appointment
          </button>
        </form>

        <div className="lg:col-span-7 bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-extrabold flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-lavender-600" />
              Calendar Schedule
            </h2>
            <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
              {(['day', 'week', 'month'] as const).map((vm) => (
                <button
                  key={vm}
                  type="button"
                  onClick={() => setViewMode(vm)}
                  className={`px-3 py-1 rounded-lg capitalize ${
                    viewMode === vm ? 'bg-white text-lavender-800 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {vm}
                </button>
              ))}
            </div>
          </div>

          {visibleAppts.length === 0 ? (
            <p className="text-sm text-slate-500 p-6 text-center">No appointments in this {viewMode} range.</p>
          ) : (
            <div className="space-y-3">
              {visibleAppts.map((appt) => {
                const ch = children.find((c) => c.id === appt.child_id);
                return (
                  <div key={appt.id} className="p-4 rounded-2xl bg-lavender-50/50 dark:bg-slate-900 border border-lavender-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                        <span>{ch?.first_name || 'Child'}</span>
                        <span className="px-2 py-0.5 rounded-full bg-white border text-[10px] uppercase font-bold">
                          {appt.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(appt.scheduled_start).toLocaleString()} ({appt.duration_minutes}m)
                        {appt.mode === 'online' && (
                          <span className="inline-flex items-center gap-1 text-calmteal-700 font-bold">
                            <Video className="w-3 h-3" /> Online
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">{appt.objectives}</p>
                    </div>

                    {appt.status !== 'cancelled' && appt.status !== 'completed' && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateAppointmentStatus(appt.id, 'completed')}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                        >
                          Complete
                        </button>
                        <button
                          type="button"
                          onClick={() => updateAppointmentStatus(appt.id, 'cancelled')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 text-xs font-bold"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Cancel
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </TherapistLayout>
  );
};
