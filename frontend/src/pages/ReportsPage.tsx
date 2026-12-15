import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, Download, FileText } from 'lucide-react';
import { TherapistLayout } from '../layouts/TherapistLayout';
import { api } from '../services/api';
import { downloadSessionReportPdf } from '../services/pdfReport';

export const ReportsPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const [reports, setReports] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [comments, setComments] = useState('');
  const [therapistName, setTherapistName] = useState('Dr. Ananya Rao');
  const [savedNotice, setSavedNotice] = useState('');

  const load = () => {
    api.getReports().then((list) => {
      setReports(list);
      const target = id ? list.find((r) => r.id === id) || list[0] : list[0];
      if (target) {
        setSelected(target);
        setComments(target.therapist_comments || '');
        setTherapistName(target.therapist_name || 'Dr. Ananya Rao');
      }
    });
  };

  useEffect(load, [id]);

  const handleSaveAndApprove = async (approve: boolean) => {
    if (!selected) return;
    const updated = await api.approveReport(selected.id, {
      approve,
      therapist_name: therapistName,
      therapist_comments: comments,
      recommendations: selected.recommendations,
    });
    setSelected(updated);
    setSavedNotice(approve ? 'Report approved and marked final.' : 'Draft comments saved.');
    load();
  };

  const m = selected?.summary_metrics || {};

  return (
    <TherapistLayout title="Session Reports & PDF Export" subtitle="Review, edit, approve, and download professional PDF clinical-support reports">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-2.5">
          {reports.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                setSelected(r);
                setComments(r.therapist_comments || '');
                setTherapistName(r.therapist_name || 'Dr. Ananya Rao');
                setSavedNotice('');
              }}
              className={`w-full text-left p-4 rounded-2xl border transition ${
                selected?.id === r.id
                  ? 'bg-white dark:bg-slate-800 border-lavender-500 shadow-sm'
                  : 'bg-white/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-lavender-600" />
                  {r.participant_id}
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                    r.approval_status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {r.approval_status}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-1 capitalize">
                {(r.summary_metrics?.objective_id || '').replace(/_/g, ' ')} &bull; {r.summary_metrics?.questions_attempted ?? 0} questions
              </div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8">
          {!selected ? (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500">
              Complete a session to generate a report.
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700 pb-4">
                <div>
                  <h2 className="text-lg font-bold">
                    Session Support Report — {selected.participant_id}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Date: {(m.session_date || selected.created_at).slice(0, 10)} &bull; Duration: {m.duration_seconds || 0}s &bull; Mode: {m.mode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadSessionReportPdf(selected)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-lavender-600 text-white text-xs font-bold hover:bg-lavender-700 shadow-xs"
                >
                  <Download className="w-4 h-4" />
                  Download PDF Report
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900">
                  <div className="text-xl font-extrabold">{m.questions_attempted ?? 0}</div>
                  <div className="text-slate-500">Attempted</div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                  <div className="text-xl font-extrabold text-emerald-700">{m.independent_correct ?? 0}</div>
                  <div className="text-slate-500">Independent</div>
                </div>
                <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/30">
                  <div className="text-xl font-extrabold text-blue-700">{m.assisted_correct ?? 0}</div>
                  <div className="text-slate-500">Assisted</div>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30">
                  <div className="text-xl font-extrabold text-amber-700">{m.incorrect ?? 0} / {m.uncertain ?? 0}</div>
                  <div className="text-slate-500">Inc / Uncertain</div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-bold">Evidence-Based Observations</h3>
                {(selected.observations || []).map((obs: any, i: number) => (
                  <div key={i} className="p-3 rounded-xl bg-lavender-50/60 dark:bg-slate-900 text-xs space-y-1">
                    <div className="font-bold capitalize">{(obs.skill_id || '').replace(/_/g, ' ')}</div>
                    <p>{obs.observation}</p>
                    <p className="text-slate-500">{obs.evidence_limitation}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Therapist Name</label>
                  <input
                    value={therapistName}
                    onChange={(e) => setTherapistName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Approval Status</label>
                  <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold capitalize">
                    {selected.approval_status}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Therapist Comments &amp; Clinical Context</label>
                <textarea
                  rows={3}
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />
              </div>

              {savedNotice && <p className="text-xs font-semibold text-emerald-600">{savedNotice}</p>}

              <div className="flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleSaveAndApprove(false)}
                  className="px-4 py-2 rounded-xl border text-xs font-semibold"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveAndApprove(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-calmteal-600 text-white text-xs font-bold hover:bg-calmteal-700"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Approve Final Report
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </TherapistLayout>
  );
};
