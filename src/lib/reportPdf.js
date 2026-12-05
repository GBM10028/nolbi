import { jsPDF } from "jspdf";
import { shortDate } from "@/lib/reports";

const INK = [30, 26, 22];
const MUTED = [110, 100, 92];

export function downloadReportPdf(report) {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const left = 48;
  const width = 516;
  let y = 60;

  const text = (value, { size = 11, bold = false, gap = 6, color = INK } = {}) => {
    if (!value) return;
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...color);
    doc.splitTextToSize(String(value), width).forEach((line) => {
      if (y > 730) {
        doc.addPage();
        y = 60;
      }
      doc.text(line, left, y);
      y += size + 4;
    });
    y += gap;
  };

  const heading = (value) => {
    if (y > 700) {
      doc.addPage();
      y = 60;
    }
    y += 6;
    text(value, { size: 12, bold: true, gap: 4 });
    doc.setDrawColor(220, 214, 206);
    doc.line(left, y - 2, left + width, y - 2);
    y += 10;
  };

  text("NOLBI", { size: 10, bold: true, color: MUTED, gap: 2 });
  text(`Monthly care report — ${report.monthLabel}`, { size: 20, bold: true, gap: 4 });
  text(`Client: ${report.clientName}`, { size: 12, gap: 2 });
  text(`Generated ${shortDate(report.generatedAt)}`, { size: 9, color: MUTED, gap: 10 });

  heading("This month at a glance");
  text(`${report.visitCount} visit${report.visitCount === 1 ? "" : "s"} recorded`, { gap: 2 });
  text(`${report.tasks.completed} of ${report.tasks.total} care tasks completed`, { gap: 2 });
  text(
    `${report.medTotals.taken} medication observations taken, ${report.medTotals.notTaken} not taken`,
    { gap: 2 },
  );
  text(`${report.appointments.length} appointment${report.appointments.length === 1 ? "" : "s"}`, { gap: 8 });

  if (report.visits.length) {
    heading("Visits");
    report.visits.forEach((visit) => {
      text(`${shortDate(visit.date)}${visit.caregiver ? ` — ${visit.caregiver}` : ""}`, { bold: true, gap: 2 });
      text(visit.summary || "No summary recorded.", { gap: visit.changes || visit.followUp ? 2 : 8 });
      if (visit.changes) text(`Changes: ${visit.changes}`, { size: 10, color: MUTED, gap: 2 });
      if (visit.followUp) text(`Follow up: ${visit.followUp}`, { size: 10, color: MUTED, gap: 2 });
      y += 6;
    });
  }

  if (report.medications.length) {
    heading("Medication observations");
    report.medications.forEach((row) => {
      text(`${row.name}: ${row.taken} taken, ${row.notTaken} not taken`, { size: 10, gap: 2 });
    });
    y += 6;
  }

  if (report.appointments.length) {
    heading("Appointments");
    report.appointments.forEach((appointment) => {
      text(
        `${shortDate(appointment.date)} — ${appointment.title}${appointment.provider ? ` (${appointment.provider})` : ""}${appointment.location ? `, ${appointment.location}` : ""}`,
        { size: 10, gap: 2 },
      );
    });
    y += 6;
  }

  if (report.concerns.length) {
    heading("Concerns raised");
    report.concerns.forEach((concern) => text(`${shortDate(concern.date)}: ${concern.text}`, { size: 10, gap: 2 }));
    y += 6;
  }

  if (report.followUps.length) {
    heading("Follow-up");
    report.followUps.forEach((item) => text(`${shortDate(item.date)}: ${item.text}`, { size: 10, gap: 2 }));
    y += 6;
  }

  if (report.strategy) {
    heading("Communication plan");
    text(report.strategy.summary, { size: 10, gap: 2 });
    report.strategy.adjustments.forEach((item) => text(`• ${item}`, { size: 10, gap: 2 }));
    y += 6;
  }

  text(
    "Draft output is reviewed by a clinician before it enters the care record. This report does not diagnose or replace clinical judgement.",
    { size: 8, color: MUTED, gap: 0 },
  );

  doc.save(`nolbi-care-report-${report.clientName.replace(/\s+/g, "-").toLowerCase()}-${report.month}.pdf`);
}