import { jsPDF } from 'jspdf';
import type { ProgressReport } from '../types/collab';

/**
 * Downloadable Parent–Therapist Approved Progress Report PDF.
 * Generated strictly from recorded therapy session metrics and therapist notes.
 */
export function downloadCollabProgressReportPdf(
  report: ProgressReport,
  childName: string,
  therapistName: string
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  let y = 18;

  const ensureSpace = (needed = 24) => {
    if (y + needed > 276) {
      doc.addPage();
      y = 18;
    }
  };

  doc.setFillColor(109, 40, 217);
  doc.rect(0, 0, 210, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('EngageAble AI — Collaborative Therapy Progress Report', 14, 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('Parent–Therapist Collaborative Summary | Supports Professional Care (Non-Diagnostic)', 14, 22);

  y = 38;
  doc.setTextColor(30, 41, 59);
  doc.setFillColor(245, 243, 255);
  doc.roundedRect(14, y, 182, 28, 3, 3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Child: ${childName}`, 18, y + 8);
  doc.text(`Therapist: ${therapistName}`, 108, y + 8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Report Title: ${report.title}`, 18, y + 15);
  doc.text(`Status: ${report.approval_status.toUpperCase()}`, 108, y + 15);
  doc.text(`Date: ${report.created_at.slice(0, 10)}`, 18, y + 22);
  doc.text(
    `Manual Prompts: ${report.manual_prompts_count} | Auto Hints: ${report.automated_hints_count} | Breaks: ${report.breaks_taken}`,
    108,
    y + 22
  );
  y += 36;

  const sections: Array<[string, string]> = [
    ['1. Session Objective Summary', report.objective_summary],
    ['2. Activities Performed', report.activities_summary],
    ['3. Engagement Observations', report.engagement_summary],
    ['4. Therapist Notes', report.therapist_notes],
    ['5. Suggested Home Practice', report.home_recommendations],
    ['6. Next Session Recommendations', report.next_session_recommendations],
  ];

  sections.forEach(([heading, body]) => {
    ensureSpace(26);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(91, 33, 182);
    doc.text(heading, 14, y);
    y += 5.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    const wrapped = doc.splitTextToSize(body || 'No additional notes recorded.', 180);
    doc.text(wrapped, 14, y);
    y += wrapped.length * 4.8 + 5;
  });

  ensureSpace(18);
  doc.setFillColor(240, 253, 250);
  doc.roundedRect(14, y, 182, 14, 2, 2, 'F');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 118, 110);
  doc.text(
    'Privacy & Scope Notice: This summary reflects observed educational and engagement milestones only. It does not replace clinical diagnosis or professional care.',
    17,
    y + 8.5,
    { maxWidth: 176 }
  );

  doc.save(`EngageAble_Progress_Report_${childName.replace(/\s+/g, '_')}_${report.created_at.slice(0, 10)}.pdf`);
}
