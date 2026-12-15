import React from 'react';
import { CheckCircle2, Download, Printer } from 'lucide-react';
import { TherapistLayout } from '../../layouts/TherapistLayout';
import { downloadCollabProgressReportPdf } from '../../services/collabPdf';
import { useCollabStore } from '../../stores/useCollabStore';

export const TherapistReportsPage: React.FC = () => {
  const { currentUser, children, reports, updateProgressReport, approveProgressReport } =
    useCollabStore();

  return (
    <TherapistLayout
      title="Post-Session Progress Reports"
      subtitle="Review & edit auto-drafted session summaries, approve to notify the parent, or export printable PDFs."
    >
      <div className="space-y-5">
        {reports.map((rep) => {
          const child = children.find((c) => c.id === rep.child_id);
          return (
            <div key={rep.id} className="bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase ${
                      rep.approval_status === 'approved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {rep.approval_status}
                  </span>
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">
                    {rep.title}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Child: {child?.first_name || 'Child'} • Manual Prompts: {rep.manual_prompts_count} • Auto Hints:{' '}
                    {rep.automated_hints_count} • Breaks: {rep.breaks_taken}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {rep.approval_status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => approveProgressReport(rep.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Approve &amp; Share with Parent
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadCollabProgressReportPdf(
                        rep,
                        child?.first_name || 'Child',
                        currentUser?.full_name || 'Therapist'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-lavender-600 text-white text-xs font-bold hover:bg-lavender-700"
                  >
                    <Download className="w-3.5 h-3.5" /> PDF
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-lavender-50/70">
                  <strong>Objectives &amp; Activities:</strong> {rep.objective_summary} — {rep.activities_summary}
                </div>
                <div className="p-3 rounded-xl bg-calmteal-50/70">
                  <strong>Engagement Summary:</strong> {rep.engagement_summary}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Therapist Notes</label>
                  <textarea
                    rows={3}
                    value={rep.therapist_notes}
                    onChange={(e) => updateProgressReport(rep.id, { therapist_notes: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Suggested Home Activities</label>
                  <textarea
                    rows={3}
                    value={rep.home_recommendations}
                    onChange={(e) => updateProgressReport(rep.id, { home_recommendations: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Next Session Recommendations</label>
                  <textarea
                    rows={3}
                    value={rep.next_session_recommendations}
                    onChange={(e) => updateProgressReport(rep.id, { next_session_recommendations: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </TherapistLayout>
  );
};
