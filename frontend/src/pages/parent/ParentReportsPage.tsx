import React from 'react';
import { Download, FileText, Printer } from 'lucide-react';
import { ParentLayout } from '../../layouts/ParentLayout';
import { downloadCollabProgressReportPdf } from '../../services/collabPdf';
import { useCollabStore } from '../../stores/useCollabStore';

export const ParentReportsPage: React.FC = () => {
  const { currentUser, children, therapists, reports } = useCollabStore();
  const child = children.find((c) => c.parent_id === currentUser?.id) || children[0];
  const approved = reports.filter(
    (r) => r.child_id === child?.id && r.approval_status === 'approved'
  );

  return (
    <ParentLayout
      title="Approved Progress Reports"
      subtitle="Clear, parent-friendly summaries approved by your therapist. Download printable PDFs anytime."
    >
      {approved.length === 0 ? (
        <div className="bg-white rounded-2xl border border-lavender-200 p-8 text-center text-sm text-slate-500">
          No approved reports yet. Once your therapist approves a session report, it appears here immediately.
        </div>
      ) : (
        <div className="space-y-5">
          {approved.map((rep) => {
            const th = therapists.find((t) => t.id === rep.therapist_id);
            return (
              <div key={rep.id} className="bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                      <FileText className="w-3 h-3" /> Therapist Approved
                    </span>
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">
                      {rep.title}
                    </h2>
                    <p className="text-xs text-slate-500">
                      Prepared by {th?.full_name || 'Therapist'} •{' '}
                      {new Date(rep.approved_at || rep.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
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
                          th?.full_name || 'Therapist'
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-lavender-600 text-white text-xs font-bold hover:bg-lavender-700"
                    >
                      <Download className="w-3.5 h-3.5" /> Download PDF
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="p-4 rounded-2xl bg-lavender-50/70 space-y-1">
                    <div className="text-xs font-extrabold text-lavender-900">Session Goal &amp; Activities</div>
                    <p className="text-slate-700">{rep.objective_summary}</p>
                    <p className="text-xs text-slate-500">{rep.activities_summary}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-calmteal-50/70 space-y-1">
                    <div className="text-xs font-extrabold text-calmteal-900">Engagement Summary</div>
                    <p className="text-slate-700">{rep.engagement_summary}</p>
                    <p className="text-xs text-slate-500">
                      Manual prompts: {rep.manual_prompts_count} • Gentle app hints: {rep.automated_hints_count} • Breaks: {rep.breaks_taken}
                    </p>
                  </div>
                </div>

                <div className="text-sm text-slate-700 space-y-2">
                  <div><strong>Therapist Notes:</strong> {rep.therapist_notes}</div>
                  <div><strong>Home Practice Ideas:</strong> {rep.home_recommendations}</div>
                  <div><strong>Next Focus:</strong> {rep.next_session_recommendations}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ParentLayout>
  );
};
