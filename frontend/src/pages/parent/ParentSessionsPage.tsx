import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Check, Clock, RefreshCw, Video } from 'lucide-react';
import { ParentLayout } from '../../layouts/ParentLayout';
import { useCollabStore } from '../../stores/useCollabStore';

export const ParentSessionsPage: React.FC = () => {
  const {
    currentUser,
    children,
    appointments,
    therapists,
    confirmAppointment,
    requestAppointmentReschedule,
  } = useCollabStore();

  const child = children.find((c) => c.parent_id === currentUser?.id) || children[0];
  const myAppts = appointments
    .filter((a) => a.child_id === child?.id)
    .sort((a, b) => a.scheduled_start.localeCompare(b.scheduled_start));

  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [rescheduleNote, setRescheduleNote] = useState('');

  const upcoming = myAppts.filter((a) => a.status !== 'completed' && a.status !== 'cancelled');
  const past = myAppts.filter((a) => a.status === 'completed' || a.status === 'cancelled');

  return (
    <ParentLayout
      title="Therapy Sessions & Appointments"
      subtitle="Confirm upcoming appointments, request rescheduling, or join your child's online interactive room."
    >
      <div className="space-y-6">
        <div className="space-y-3">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            Upcoming Sessions ({upcoming.length})
          </h2>
          {upcoming.length === 0 ? (
            <div className="bg-white rounded-2xl border border-lavender-200 p-6 text-sm text-slate-500">
              No upcoming sessions scheduled yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {upcoming.map((appt) => {
                const th = therapists.find((t) => t.id === appt.therapist_id);
                return (
                  <div key={appt.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                        <Calendar className="w-4 h-4 text-lavender-600" />
                        {new Date(appt.scheduled_start).toLocaleString([], {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-lavender-100 text-lavender-900 text-[11px] font-bold capitalize">
                        {appt.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Therapist: <strong>{th?.full_name || 'Therapist'}</strong> •{' '}
                      {appt.mode === 'online' ? 'Online Tele-Session' : 'In-Person'} ({appt.duration_minutes} min)
                    </p>
                    <p className="text-xs text-slate-700 dark:text-slate-200">
                      Objectives: {appt.objectives}
                    </p>
                    {appt.reschedule_note && (
                      <p className="text-xs text-amber-800 bg-amber-50 p-2 rounded-xl">
                        Reschedule Note: {appt.reschedule_note}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2 pt-1">
                      {appt.status === 'scheduled' && (
                        <button
                          type="button"
                          onClick={() => confirmAppointment(appt.id)}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                        >
                          <Check className="w-3.5 h-3.5" /> Confirm
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setRescheduleId(appt.id)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold hover:bg-slate-50"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Request Reschedule
                      </button>
                      {appt.mode === 'online' && (
                        <Link
                          to="/child"
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-calmteal-600 text-white text-xs font-bold hover:bg-calmteal-700"
                        >
                          <Video className="w-3.5 h-3.5" /> Open Child Interactive View
                        </Link>
                      )}
                    </div>

                    {rescheduleId === appt.id && (
                      <div className="pt-2 space-y-2 border-t border-slate-100">
                        <input
                          type="text"
                          value={rescheduleNote}
                          onChange={(e) => setRescheduleNote(e.target.value)}
                          placeholder="Suggested new date/time (e.g., Thursday 4 PM)..."
                          className="w-full px-3 py-2 rounded-xl border text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            requestAppointmentReschedule(appt.id, rescheduleNote);
                            setRescheduleId(null);
                            setRescheduleNote('');
                          }}
                          className="px-3.5 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-bold"
                        >
                          Send Reschedule Request
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            Previous Sessions ({past.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {past.map((appt) => (
              <div key={appt.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 p-4 space-y-1">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="flex items-center gap-1.5 text-slate-700">
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(appt.scheduled_start).toLocaleDateString()}
                  </span>
                  <span className="uppercase text-slate-500">{appt.status}</span>
                </div>
                <p className="text-xs text-slate-600">{appt.objectives}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ParentLayout>
  );
};
