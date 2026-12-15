import { jsPDF } from 'jspdf';

/**
 * Generate and download an attractive, evidence-backed Therapist Session Report PDF.
 * Every number is drawn directly from recorded session summary metrics.
 */
export function downloadSessionReportPdf(report: any): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const m = report.summary_metrics || {};
  let y = 18;

  const addPageIfNeeded = (neededHeight = 20) => {
    if (y + neededHeight > 278) {
      doc.addPage();
      y = 18;
    }
  };

  // Header Banner
  doc.setFillColor(116, 62, 230); // Soft clinical lavender-violet
  doc.rect(0, 0, 210, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('EngageAble AI — Session Support Report', 14, 14);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Every Response Shapes the Next Question | Non-Diagnostic Educational Summary', 14, 22);

  y = 38;
  doc.setTextColor(30, 41, 59);

  // Metadata Box
  doc.setFillColor(247, 245, 255);
  doc.roundedRect(14, y, 182, 32, 3, 3, 'F');
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`Participant ID: ${report.participant_id || 'N/A'}`, 18, y + 8);
  doc.text(`Therapist: ${report.therapist_name || 'N/A'}`, 105, y + 8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Objective: ${(m.objective_id || 'N/A').replace(/_/g, ' ')}`, 18, y + 15);
  doc.text(`Approval Status: ${(report.approval_status || 'draft').toUpperCase()}`, 105, y + 15);
  doc.text(`Session Date: ${(m.session_date || report.created_at || '').slice(0, 10)}`, 18, y + 22);
  doc.text(`Duration: ${Math.round((m.duration_seconds || 0) / 60)} min (${m.duration_seconds || 0}s)`, 105, y + 22);
  doc.text(
    `Mode: ${m.mode || 'offline_adaptive'} ${m.is_simulated ? '(SIMULATED DATA)' : ''}`,
    18,
    y + 29
  );
  y += 40;

  // Metrics Summary Grid
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('1. Recorded Task Performance Metrics', 14, y);
  y += 6;

  const stats = [
    ['Questions Attempted', String(m.questions_attempted ?? 0)],
    ['Independent Correct', String(m.independent_correct ?? 0)],
    ['Assisted Correct', String(m.assisted_correct ?? 0)],
    ['Incorrect', String(m.incorrect ?? 0)],
    ['Uncertain (e.g. Speech)', String(m.uncertain ?? 0)],
    ['Skipped', String(m.skipped ?? 0)],
    ['Break Requests', String(m.break_requests ?? 0)],
    ['Digital Prompts', String(m.automated_digital_prompts ?? 0)],
  ];

  doc.setFontSize(9.5);
  stats.forEach((row, idx) => {
    const col = idx % 2 === 0 ? 14 : 108;
    if (idx % 2 === 0 && idx > 0) y += 8;
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(col, y, 88, 7, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'normal');
    doc.text(row[0], col + 3, y + 4.8);
    doc.setFont('helvetica', 'bold');
    doc.text(row[1], col + 84, y + 4.8, { align: 'right' });
  });
  y += 16;

  // Visual Bar Chart inside PDF
  addPageIfNeeded(45);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('2. Outcome Distribution Chart', 14, y);
  y += 6;

  const chartItems = [
    { label: 'Independent', val: Number(m.independent_correct ?? 0), color: [20, 184, 166] },
    { label: 'Assisted', val: Number(m.assisted_correct ?? 0), color: [59, 130, 246] },
    { label: 'Incorrect', val: Number(m.incorrect ?? 0), color: [245, 158, 11] },
    { label: 'Uncertain', val: Number(m.uncertain ?? 0), color: [139, 92, 246] },
  ];
  const maxVal = Math.max(1, ...chartItems.map((c) => c.val));
  chartItems.forEach((item) => {
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.text(item.label, 14, y + 4);
    doc.setFillColor(226, 232, 240);
    doc.rect(45, y, 120, 5, 'F');
    doc.setFillColor(item.color[0], item.color[1], item.color[2]);
    doc.rect(45, y, (item.val / maxVal) * 120, 5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.text(String(item.val), 170, y + 4);
    y += 8;
  });
  y += 6;

  // Observations & Evidence
  addPageIfNeeded(35);
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('3. Evidence-Based Learning Observations', 14, y);
  y += 6;

  const obsList = Array.isArray(report.observations) ? report.observations : [];
  if (obsList.length === 0) {
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'normal');
    doc.text('No observations recorded yet for this session.', 14, y);
    y += 8;
  } else {
    obsList.forEach((obs: any, i: number) => {
      addPageIfNeeded(28);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text(`${i + 1}. Skill: ${(obs.skill_id || 'general').replace(/_/g, ' ')} [${obs.status || 'pending'}]`, 14, y);
      y += 5;
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(obs.observation || obs.observation_text || '', 180);
      doc.text(lines, 16, y);
      y += lines.length * 4.5 + 2;
      if (obs.evidence_limitation) {
        doc.setTextColor(100, 116, 139);
        const limLines = doc.splitTextToSize(`Limitation: ${obs.evidence_limitation}`, 180);
        doc.text(limLines, 16, y);
        y += limLines.length * 4.2 + 4;
        doc.setTextColor(30, 41, 59);
      }
    });
  }

  // Recommendations & Therapist Comments
  addPageIfNeeded(30);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('4. Suggested Next-Session Recommendations', 14, y);
  y += 6;
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  (report.recommendations || []).forEach((rec: string) => {
    addPageIfNeeded(10);
    const lines = doc.splitTextToSize(`• ${rec}`, 180);
    doc.text(lines, 16, y);
    y += lines.length * 4.6 + 1.5;
  });

  if (report.therapist_comments) {
    y += 4;
    addPageIfNeeded(20);
    doc.setFont('helvetica', 'bold');
    doc.text('Therapist Notes:', 14, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    const cLines = doc.splitTextToSize(report.therapist_comments, 180);
    doc.text(cLines, 14, y);
    y += cLines.length * 4.6;
  }

  // Footer Disclaimer
  addPageIfNeeded(18);
  y = Math.max(y + 8, 265);
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Prototype Notice: EngageAble AI provides educational and behavioural therapy support only. It does not diagnose medical, psychological, or intellectual conditions.',
    14,
    y,
    { maxWidth: 182 }
  );

  doc.save(`EngageAble_Report_${report.participant_id || 'session'}_${report.id || ''}.pdf`);
}

/**
 * Generate a downloadable PDF report for 3D Video Reactions & Live Webcam Engagement Observations.
 */
export function downloadVideoReactionReportPdf(params: {
  participantId: string;
  sessionId: string;
  avgInterestScore: number;
  eyeComfortMode: boolean;
  reactions: Array<{
    videoTitle: string;
    reactionLabel: string;
    source: string;
    interestScore: number;
    eyeComfortMode: boolean;
    timestamp: string;
  }>;
}): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  let y = 18;

  doc.setFillColor(13, 148, 136);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(17);
  doc.setFont('helvetica', 'bold');
  doc.text('CalmStep 3D — Video & Webcam Reaction Report', 14, 13);
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.text('Eye-Safe Interactive 3D Story Observations | Non-Diagnostic Behavioral Support', 14, 21);

  y = 36;
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.text(`Participant ID: ${params.participantId}`, 14, y);
  doc.text(`Session ID: ${params.sessionId}`, 105, y);
  y += 6;
  doc.text(`Average Interaction Interest: ${params.avgInterestScore}%`, 14, y);
  doc.text(`Eye-Comfort Warm Shield: ${params.eyeComfortMode ? 'Enabled (Low Glare)' : 'Standard'}`, 105, y);
  y += 10;

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(`Recorded Reactions (${params.reactions.length} events)`, 14, y);
  y += 7;

  doc.setFontSize(9);
  if (params.reactions.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.text('No 3D video reactions recorded in this session yet.', 14, y);
  } else {
    params.reactions.slice(0, 22).forEach((r, idx) => {
      if (y > 268) {
        doc.addPage();
        y = 18;
      }
      doc.setFont('helvetica', 'bold');
      doc.text(`${idx + 1}. ${r.videoTitle} — ${r.reactionLabel}`, 14, y);
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(
        `Source: ${r.source === 'webcam_observed' ? 'Webcam Observed' : 'Child Interactive Tap'} | Interest: ${r.interestScore}% | ${r.timestamp.slice(11, 19)} UTC`,
        16,
        y
      );
      doc.setTextColor(30, 41, 59);
      y += 6.5;
    });
  }

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Privacy & Non-Diagnostic Notice: Webcam reactions are computed locally in browser memory with zero video stored or uploaded. Observations do not constitute medical diagnoses.',
    14,
    280,
    { maxWidth: 182 }
  );

  doc.save(`CalmStep_3D_Reaction_Report_${params.participantId}.pdf`);
}
