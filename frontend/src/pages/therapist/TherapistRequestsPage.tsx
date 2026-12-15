import React from 'react';
import { Check, ShieldCheck, UserPlus, X } from 'lucide-react';
import { TherapistLayout } from '../../layouts/TherapistLayout';
import { useCollabStore } from '../../stores/useCollabStore';

export const TherapistRequestsPage: React.FC = () => {
  const { currentUser, connections, children, consents, respondConnectionRequest } = useCollabStore();
  const mine = connections.filter((c) => c.therapist_id === currentUser?.id);

  return (
    <TherapistLayout
      title="Parent Connection Requests"
      subtitle="Review and accept parent access invitations before viewing any child's private records."
    >
      {mine.length === 0 ? (
        <div className="bg-white rounded-2xl border border-lavender-200 p-8 text-center text-sm text-slate-500">
          No connection requests received yet.
        </div>
      ) : (
        <div className="space-y-4">
          {mine.map((conn) => {
            const child = children.find((c) => c.id === conn.child_id);
            const consent = consents.find((c) => c.child_id === conn.child_id);
            return (
              <div key={conn.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-lavender-600" />
                    <span className="font-extrabold text-slate-900 dark:text-white">
                      {child?.first_name || 'Child Participant'} ({child?.age_years || 5} yrs)
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-lavender-100 text-lavender-900 text-[11px] font-bold capitalize">
                      {conn.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{conn.request_message || 'Parent requested collaborative care connection.'}</p>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Parental Data Consent: {consent?.data_collection_consented ? 'Verified' : 'Pending'}
                  </div>
                </div>

                {conn.status === 'pending' && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => respondConnectionRequest(conn.id, 'approved')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                    >
                      <Check className="w-4 h-4" /> Accept Connection
                    </button>
                    <button
                      type="button"
                      onClick={() => respondConnectionRequest(conn.id, 'declined')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-50"
                    >
                      <X className="w-4 h-4" /> Decline
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </TherapistLayout>
  );
};
