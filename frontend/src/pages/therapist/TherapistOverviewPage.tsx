import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  CalendarDays,
  ClipboardCheck,
  MessageSquare,
  UserPlus,
  Users,
} from 'lucide-react';
import { TherapistLayout } from '../../layouts/TherapistLayout';
import { useCollabStore } from '../../stores/useCollabStore';

export const TherapistOverviewPage: React.FC = () => {
  const {
    currentUser,
    children,
    connections,
    appointments,
    observations,
    conversations,
    messages,
    reports,
    startTherapySession,
  } = useCollabStore();

  const therapistId = currentUser?.id;
  const approvedChildIds = connections
    .filter((c) => c.therapist_id === therapistId && c.status === 'approved')
    .map((c) => c.child_id);
  const connectedChildren = children.filter((c) => approvedChildIds.includes(c.id));

  const upcomingSessions = appointments.filter(
    (a) =>
      a.therapist_id === therapistId &&
      a.status !== 'completed' &&
      a.status !== 'cancelled'
  );
  const pendingObs = observations.filter(
    (o) => o.therapist_id === therapistId && !o.reviewed_by_therapist
  );
  const pendingReqs = connections.filter(
    (c) => c.therapist_id === therapistId && c.status === 'pending'
  );
  const myConvIds = conversations.filter((c) => c.therapist_id === therapistId).map((c) => c.id);
  const unreadMsgs = messages.filter(
    (m) => myConvIds.includes(m.conversation_id) && m.sender_role === 'parent' && !m.read_at
  );

  const stats = [
    { label: 'Connected Children', value: connectedChildren.length, icon: Users, to: '/therapist/patients', color: 'text-lavender-700 bg-lavender-50' },
    { label: 'Upcoming Sessions', value: upcomingSessions.length, icon: CalendarDays, to: '/therapist/calendar', color: 'text-calmteal-700 bg-calmteal-50' },
    { label: 'Pending Observations', value: pendingObs.length, icon: ClipboardCheck, to: '/therapist/observations', color: 'text-amber-700 bg-amber-50' },
    { label: 'Unread Messages', value: unreadMsgs.length, icon: MessageSquare, to: '/therapist/messages', color: 'text-sky-700 bg-sky-50' },
    { label: 'Connection Requests', value: pendingReqs.length, icon: UserPlus, to: '/therapist/requests', color: 'text-rose-700 bg-rose-50' },
  ];

  return (
    <TherapistLayout
      title={`Clinical Overview — ${currentUser?.full_name || 'Therapist'}`}
      subtitle="Connected families, pending home observations, upcoming sessions & live interactive therapy room."
    >
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map(({ label, value, icon: Icon, to, color }) => (
          <Link
            key={label}
            to={to}
            className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 dark:border-slate-700 p-4 space-y-2 hover:border-lavender-400 transition"
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{value}</div>
            <div className="text-xs font-bold text-slate-500">{label}</div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Connected Patients Quick Launch */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Approved Connected Children
            </h2>
            <Link to="/therapist/patients" className="text-xs font-bold text-lavender-700 hover:underline">
              Open Patient Workspaces &rarr;
            </Link>
          </div>
          {connectedChildren.length === 0 ? (
            <p className="text-sm text-slate-500">
              No approved patient connections yet. Check Connection Requests to accept parent invitations.
            </p>
          ) : (
            <div className="space-y-3">
              {connectedChildren.map((child) => (
                <div
                  key={child.id}
                  className="p-4 rounded-2xl bg-lavender-50/50 dark:bg-slate-900 border border-lavender-100 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-extrabold text-slate-900 dark:text-white">
                      {child.first_name} ({child.age_years} yrs)
                    </div>
                    <p className="text-xs text-slate-500">
                      Interests: {child.favorite_animals.join(', ') || 'None listed'} • Preferred Companion:{' '}
                      <span className="capitalize font-semibold">{child.companion_avatar}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/therapist/patients/${child.id}`}
                      className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold"
                    >
                      Patient Workspace
                    </Link>
                    <Link
                      to="/therapist/room"
                      onClick={() => startTherapySession(child.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-calmteal-600 text-white text-xs font-bold hover:bg-calmteal-700"
                    >
                      <Activity className="w-3.5 h-3.5" /> Start Session
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Session Summaries */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Recent Session Summaries
            </h2>
            <Link to="/therapist/reports" className="text-xs font-bold text-lavender-700 hover:underline">
              All Reports &rarr;
            </Link>
          </div>
          {reports.slice(0, 3).map((rep) => (
            <div key={rep.id} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-xs text-slate-900 dark:text-white">{rep.title}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    rep.approval_status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {rep.approval_status}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{rep.engagement_summary}</p>
            </div>
          ))}
        </div>
      </div>
    </TherapistLayout>
  );
};
