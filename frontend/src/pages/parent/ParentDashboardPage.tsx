import React from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  ClipboardEdit,
  FileBarChart,
  MessageSquareHeart,
  Sparkles,
  UserCheck,
  Video,
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ParentLayout } from '../../layouts/ParentLayout';
import { useCollabStore } from '../../stores/useCollabStore';

export const ParentDashboardPage: React.FC = () => {
  const {
    currentUser,
    children,
    connections,
    therapists,
    appointments,
    messages,
    conversations,
    homeActivities,
    metrics,
    reports,
  } = useCollabStore();

  const child = children.find((c) => c.parent_id === currentUser?.id) || children[0];
  const activeConn = connections.find(
    (c) => c.child_id === child?.id && (c.status === 'approved' || c.status === 'pending')
  );
  const assignedTherapist = therapists.find((t) => t.id === activeConn?.therapist_id);

  const upcomingAppt = appointments
    .filter((a) => a.child_id === child?.id && a.status !== 'cancelled' && a.status !== 'completed')
    .sort((a, b) => a.scheduled_start.localeCompare(b.scheduled_start))[0];

  const myConvIds = conversations.filter((c) => c.child_id === child?.id).map((c) => c.id);
  const latestTherapistMsg = [...messages]
    .reverse()
    .find((m) => myConvIds.includes(m.conversation_id) && m.sender_role === 'therapist');

  const pendingHomeActs = homeActivities.filter(
    (a) => a.child_id === child?.id && a.status === 'assigned'
  );
  const approvedReports = reports.filter(
    (r) => r.child_id === child?.id && r.approval_status === 'approved'
  );

  const progressData = metrics
    .filter((m) => m.child_id === child?.id)
    .map((m, idx) => ({
      name: m.is_baseline ? `Baseline ${idx + 1}` : `Session ${idx + 1}`,
      engagementMin: Math.round((m.sustained_engagement_sec / 60) * 10) / 10,
    }));

  return (
    <ParentLayout
      title={`Welcome, ${currentUser?.full_name || 'Parent'}`}
      subtitle="Your child's collaborative care hub — home observations, activities & therapist updates."
    >
      {/* Hero Summary Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Child Profile Card */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 dark:border-slate-700 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {child?.avatar_signed_url ? (
              <img
                src={child.avatar_signed_url}
                alt={child.first_name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-lavender-300"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-lavender-100 text-lavender-700 flex items-center justify-center font-extrabold text-2xl">
                {child?.first_name?.[0] || 'C'}
              </div>
            )}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {child?.first_name || 'Create Child Profile'}
                </h2>
                {child?.age_years && (
                  <span className="px-2.5 py-0.5 rounded-full bg-calmteal-100 text-calmteal-900 text-xs font-bold">
                    Age {child.age_years}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                Interests: {child?.favorite_animals.join(', ') || 'None added'} • Language:{' '}
                {child?.preferred_language?.toUpperCase()}
              </p>
              <Link to="/parent/child" className="text-xs font-bold text-lavender-700 hover:underline">
                Edit Child Profile &amp; Consent &rarr;
              </Link>
            </div>
          </div>

          <Link
            to="/parent/observations"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-calmteal-600 text-white text-sm font-bold shadow-xs hover:bg-calmteal-700"
          >
            <ClipboardEdit className="w-4 h-4" />
            Submit Daily Observation
          </Link>
        </div>

        {/* Assigned Therapist Card */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 dark:border-slate-700 p-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-calmteal-600" />
              Assigned Therapist
            </span>
            {activeConn && (
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize ${
                  activeConn.status === 'approved'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {activeConn.status}
              </span>
            )}
          </div>
          {assignedTherapist ? (
            <div>
              <div className="font-extrabold text-slate-900 dark:text-white">
                {assignedTherapist.full_name}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{assignedTherapist.specialization}</p>
            </div>
          ) : (
            <p className="text-sm text-slate-500">No therapist connected yet.</p>
          )}
          <Link to="/parent/therapist" className="inline-block text-xs font-bold text-lavender-700 hover:underline">
            Manage Therapist Connection &amp; Access &rarr;
          </Link>
        </div>
      </div>

      {/* Main Grid: Upcoming Appointment, Latest Message, Pending Activities */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 dark:border-slate-700 p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-lavender-800">
            <Calendar className="w-4 h-4" />
            Upcoming Appointment
          </div>
          {upcomingAppt ? (
            <>
              <div className="font-bold text-slate-900 dark:text-white text-sm">
                {new Date(upcomingAppt.scheduled_start).toLocaleString([], {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </div>
              <p className="text-xs text-slate-500">
                {upcomingAppt.mode === 'online' ? 'Online Tele-Session' : 'In-Person Session'} •{' '}
                {upcomingAppt.duration_minutes} mins
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">{upcomingAppt.objectives}</p>
              <div className="pt-1 flex flex-wrap gap-2">
                <Link to="/parent/sessions" className="text-xs font-bold text-calmteal-700 hover:underline">
                  Confirm / Details
                </Link>
                {upcomingAppt.mode === 'online' && (
                  <Link
                    to="/child"
                    className="inline-flex items-center gap-1 text-xs font-bold text-lavender-700 hover:underline"
                  >
                    <Video className="w-3.5 h-3.5" /> Join Kid View
                  </Link>
                )}
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-500">No upcoming appointments scheduled.</p>
          )}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 dark:border-slate-700 p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-calmteal-800">
            <MessageSquareHeart className="w-4 h-4" />
            Latest Therapist Message
          </div>
          {latestTherapistMsg ? (
            <>
              <p className="text-sm text-slate-700 dark:text-slate-200 line-clamp-3">
                &ldquo;{latestTherapistMsg.body}&rdquo;
              </p>
              <Link to="/parent/messages" className="inline-block text-xs font-bold text-lavender-700 hover:underline">
                Open Messages &rarr;
              </Link>
            </>
          ) : (
            <p className="text-xs text-slate-500">No messages yet.</p>
          )}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 dark:border-slate-700 p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-amber-700">
            <Sparkles className="w-4 h-4" />
            Pending Home Activities ({pendingHomeActs.length})
          </div>
          {pendingHomeActs[0] ? (
            <>
              <div className="font-bold text-sm text-slate-900 dark:text-white">
                {pendingHomeActs[0].title}
              </div>
              <p className="text-xs text-slate-500 line-clamp-2">{pendingHomeActs[0].instructions}</p>
              <Link to="/parent/activities" className="inline-block text-xs font-bold text-calmteal-700 hover:underline">
                Start Home Activity &rarr;
              </Link>
            </>
          ) : (
            <p className="text-xs text-slate-500">All assigned activities completed!</p>
          )}
        </div>
      </div>

      {/* Recent Progress Chart + Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 dark:border-slate-700 p-6 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white">Sustained Engagement Progress</h3>
              <p className="text-xs text-slate-500">Minutes of joyful focus across baseline vs collaborative sessions</p>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800">
              Includes Simulated Demo Data
            </span>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={progressData}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis unit="m" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="engagementMin" stroke="#0d9488" fill="#ccfbf1" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 dark:border-slate-700 p-6 space-y-3">
          <div className="flex items-center gap-2 font-extrabold text-slate-900 dark:text-white">
            <FileBarChart className="w-5 h-5 text-lavender-600" />
            Approved Progress Reports ({approvedReports.length})
          </div>
          {approvedReports.length === 0 ? (
            <p className="text-sm text-slate-500">Approved therapist reports will appear here.</p>
          ) : (
            <div className="space-y-2.5">
              {approvedReports.slice(0, 3).map((rep) => (
                <div key={rep.id} className="p-3 rounded-2xl bg-lavender-50/70 dark:bg-slate-900 border border-lavender-100 space-y-1">
                  <div className="font-bold text-sm">{rep.title}</div>
                  <p className="text-xs text-slate-600 line-clamp-2">{rep.engagement_summary}</p>
                </div>
              ))}
              <Link to="/parent/reports" className="inline-block text-xs font-bold text-lavender-700 hover:underline">
                View &amp; Download PDF Reports &rarr;
              </Link>
            </div>
          )}
        </div>
      </div>
    </ParentLayout>
  );
};
