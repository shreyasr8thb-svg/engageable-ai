import React, { useState } from 'react';
import { Award, CheckCircle2, Clock, Globe, ShieldX, UserPlus } from 'lucide-react';
import { ParentLayout } from '../../layouts/ParentLayout';
import { useCollabStore } from '../../stores/useCollabStore';

export const ParentTherapistSelectPage: React.FC = () => {
  const {
    currentUser,
    children,
    therapists,
    connections,
    requestTherapistConnection,
    revokeTherapistConnection,
  } = useCollabStore();

  const child = children.find((c) => c.parent_id === currentUser?.id) || children[0];
  const [noteByTherapist, setNoteByTherapist] = useState<Record<string, string>>({});

  return (
    <ParentLayout
      title="My Therapist & Connections"
      subtitle="Select a therapist to connect. Therapists must accept your request before accessing your child's private records."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {therapists.map((th) => {
          const conn = connections.find(
            (c) => c.child_id === child?.id && c.therapist_id === th.id
          );
          const status = conn?.status;

          return (
            <div
              key={th.id}
              className="bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 dark:border-slate-700 p-6 flex flex-col justify-between space-y-4 shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-calmteal-500 to-lavender-500 text-white font-extrabold text-xl flex items-center justify-center">
                      {th.full_name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{th.full_name}</h2>
                      <p className="text-xs font-bold text-calmteal-700">{th.specialization}</p>
                      <p className="text-xs text-slate-500">{th.clinic_name}</p>
                    </div>
                  </div>
                  {status && (
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold capitalize ${
                        status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : status === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {status}
                    </span>
                  )}
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300">{th.bio}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300 bg-lavender-50/50 dark:bg-slate-900 p-3 rounded-2xl">
                  <div className="flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-lavender-600 shrink-0" />
                    <span>{th.qualifications} ({th.experience_years} yrs)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-calmteal-600 shrink-0" />
                    <span>{th.languages_spoken.join(', ')}</span>
                  </div>
                  <div className="flex items-center gap-1.5 sm:col-span-2">
                    <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>{th.availability_text}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-700 space-y-2.5">
                {status === 'approved' && conn ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" /> Approved Access Active
                    </span>
                    <button
                      type="button"
                      onClick={() => revokeTherapistConnection(conn.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100"
                    >
                      <ShieldX className="w-3.5 h-3.5" />
                      Revoke Access
                    </button>
                  </div>
                ) : status === 'pending' && conn ? (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-amber-700">
                      Connection Request Sent — awaiting therapist approval
                    </span>
                    <button
                      type="button"
                      onClick={() => revokeTherapistConnection(conn.id)}
                      className="text-xs font-bold text-slate-500 hover:text-rose-600"
                    >
                      Withdraw
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={noteByTherapist[th.id] || ''}
                      onChange={(e) =>
                        setNoteByTherapist((m) => ({ ...m, [th.id]: e.target.value }))
                      }
                      placeholder="Optional note for therapist (e.g., focus on sharing)..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        child &&
                        requestTherapistConnection(
                          child.id,
                          th.id,
                          noteByTherapist[th.id] || `Requesting collaborative therapy for ${child.first_name}.`
                        )
                      }
                      className="w-full py-2.5 rounded-xl bg-lavender-600 text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-lavender-700"
                    >
                      <UserPlus className="w-4 h-4" />
                      Connect Therapist
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </ParentLayout>
  );
};
