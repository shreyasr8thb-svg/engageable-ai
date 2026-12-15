import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BarChart3, CheckCircle2, FileText, Home } from 'lucide-react';
import { BuddyMascot } from '../animations/BuddyMascot';
import { LearningGarden } from '../components/LearningGarden';
import { api } from '../services/api';

export const SessionCompletePage: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    if (sessionId) {
      api.getSession(sessionId).then(setData).catch(() => {});
    }
  }, [sessionId]);

  const counts = data?.analytics?.counts || {};

  return (
    <div className="min-h-screen bg-gradient-to-b from-lavender-50 via-white to-calmteal-50 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full bg-white dark:bg-slate-800 rounded-3xl border-2 border-lavender-200 dark:border-slate-700 shadow-lg p-8 space-y-6 text-center">
        <div className="flex justify-center">
          <BuddyMascot mood="celebration" message="Thank you for learning together today! You did a wonderful job trying!" />
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
          <CheckCircle2 className="w-4 h-4" />
          Session Saved &amp; Automatically Documented
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-3 rounded-2xl bg-lavender-50 dark:bg-slate-900">
            <div className="text-2xl font-extrabold text-lavender-700 dark:text-lavender-300">{counts.questions_attempted ?? 0}</div>
            <div className="text-xs text-slate-500">Activities Tried</div>
          </div>
          <div className="p-3 rounded-2xl bg-calmteal-50 dark:bg-calmteal-950/30">
            <div className="text-2xl font-extrabold text-calmteal-700 dark:text-calmteal-300">{counts.independent_correct ?? 0}</div>
            <div className="text-xs text-slate-500">Independent</div>
          </div>
          <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/30">
            <div className="text-2xl font-extrabold text-blue-700 dark:text-blue-300">{counts.assisted_correct ?? 0}</div>
            <div className="text-xs text-slate-500">With Gentle Support</div>
          </div>
        </div>

        <LearningGarden rewards={data?.rewards || []} enabled={true} title="Today's Learning Garden" />

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to={`/sessions/${sessionId}/analytics`}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-lavender-600 text-white font-bold text-sm hover:bg-lavender-700"
          >
            <BarChart3 className="w-4 h-4" />
            View Session Analytics
          </Link>
          <Link
            to="/reports"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-calmteal-600 text-white font-bold text-sm hover:bg-calmteal-700"
          >
            <FileText className="w-4 h-4" />
            Review &amp; Export PDF Report
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 font-semibold text-sm"
          >
            <Home className="w-4 h-4" />
            Therapist Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
};
