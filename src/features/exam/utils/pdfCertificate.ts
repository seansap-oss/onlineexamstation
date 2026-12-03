import { jsPDF } from "jspdf";
import type { ExamAttempt, InstituteBranding } from "../types";

export function downloadScorecardPdf(attempt: ExamAttempt, branding: InstituteBranding) {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });

  // Header band
  doc.setFillColor(30, 27, 75);
  doc.rect(0, 0, 297, 36, "F");

  doc.setFillColor(6, 182, 212);
  doc.rect(0, 36, 297, 2.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text(branding.instituteName.toUpperCase(), 18, 17);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Official Exam Scorecard & Merit Certificate · ${branding.customDomain}`, 18, 25);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(attempt.passed ? "STATUS: QUALIFIED" : "STATUS: COMPLETED", 240, 20);

  // Student block
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text(attempt.studentName, 18, 56);

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(71, 85, 105);
  doc.text(`Email: ${attempt.studentEmail}  |  Batch: ${attempt.batchName}  |  Submitted: ${attempt.submittedAt}`, 18, 64);

  doc.setFont("helvetica", "bold");
  doc.setTextColor(79, 70, 229);
  doc.setFontSize(14);
  doc.text(`Assessment: ${attempt.examTitle}`, 18, 76);

  // Metric cards
  const metrics = [
    { label: "Total Score", value: `${attempt.scoreObtained} / ${attempt.maxScore}` },
    { label: "Percentage", value: `${attempt.percentage}%` },
    { label: "Accuracy", value: `${attempt.accuracy}%` },
    { label: "Est. Rank", value: `#${attempt.estimatedRank} (${attempt.percentile}%ile)` },
    { label: "Integrity Score", value: `${attempt.integrityScore}%` },
  ];

  metrics.forEach((m, idx) => {
    const x = 18 + idx * 53;
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(x, 86, 49, 26, 3, 3, "F");
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(m.label, x + 5, 95);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text(m.value, x + 5, 106);
  });

  // Section breakdown table
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text("Section-Wise Performance Breakdown", 18, 128);

  let y = 136;
  doc.setFillColor(224, 231, 255);
  doc.rect(18, y - 6, 261, 9, "F");
  doc.setFontSize(10);
  doc.text("Subject", 22, y);
  doc.text("Questions", 105, y);
  doc.text("Correct", 145, y);
  doc.text("Wrong", 185, y);
  doc.text("Score", 225, y);

  y += 9;
  doc.setFont("helvetica", "normal");
  attempt.sectionBreakdown.forEach((sec) => {
    doc.text(sec.subject, 22, y);
    doc.text(String(sec.total), 105, y);
    doc.text(String(sec.correct), 145, y);
    doc.text(String(sec.wrong), 185, y);
    doc.text(`${sec.score} / ${sec.maxScore}`, 225, y);
    y += 8;
  });

  // Footer
  doc.setDrawColor(203, 213, 225);
  doc.line(18, 184, 279, 184);
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Verified by OnlineExamStation Proctoring & Scoring Engine · Support: ${branding.supportEmail}`,
    18,
    192
  );

  doc.save(`${attempt.studentName.replace(/\s+/g, "_")}_${attempt.examId}_Scorecard.pdf`);
}
