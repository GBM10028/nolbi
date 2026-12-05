const iso = (date) => date.toISOString().slice(0, 10);

export function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

export function monthRange(month) {
  const [year, index] = month.split("-").map(Number);
  return {
    start: iso(new Date(Date.UTC(year, index - 1, 1))),
    end: iso(new Date(Date.UTC(year, index, 0))),
  };
}

export function monthLabel(month) {
  const [year, index] = month.split("-").map(Number);
  return new Date(Date.UTC(year, index - 1, 1)).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function recentMonths(count = 6) {
  const now = new Date();
  return Array.from({ length: count }, (_, offset) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
    const value = date.toISOString().slice(0, 7);
    return { value, label: monthLabel(value) };
  });
}

export function shortDate(value) {
  if (!value) return "";
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

const clip = (value, length = 400) =>
  String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, length);

/** Turn one month of a client's records into the report a family member or PCP reads. */
export function buildReport({ client, month, notes = [], tasks = [], logs = [], appointments = [], strategy }) {
  const inMonth = (value) => String(value || "").startsWith(month);

  const visits = notes
    .filter((note) => inMonth(note.visit_date))
    .sort((a, b) => String(b.visit_date).localeCompare(String(a.visit_date)))
    .map((note) => ({
      date: note.visit_date,
      caregiver: clip(note.caregiver_name, 80),
      summary: clip(note.summary, 600),
      concerns: clip(note.concerns, 400),
      changes: clip(note.changes, 400),
      followUp: clip(note.follow_up, 400),
    }));

  const byMed = new Map();
  logs
    .filter((log) => inMonth(log.date))
    .forEach((log) => {
      const key = log.medication_id || log.medication_name || "unknown";
      const entry = byMed.get(key) || { name: clip(log.medication_name || "Medication", 80), taken: 0, notTaken: 0 };
      if (log.status === "not_taken") entry.notTaken += 1;
      else entry.taken += 1;
      byMed.set(key, entry);
    });

  const medications = Array.from(byMed.values()).sort((a, b) => a.name.localeCompare(b.name));

  return {
    month,
    monthLabel: monthLabel(month),
    generatedAt: new Date().toISOString(),
    clientName: client.preferred_name || client.first_name,
    visits,
    visitCount: visits.length,
    tasks: {
      completed: tasks.filter((task) => task.done && inMonth(task.done_date)).length,
      total: tasks.length,
    },
    medications,
    medTotals: medications.reduce(
      (acc, row) => ({ taken: acc.taken + row.taken, notTaken: acc.notTaken + row.notTaken }),
      { taken: 0, notTaken: 0 },
    ),
    appointments: appointments
      .filter((appointment) => inMonth(appointment.date))
      .sort((a, b) => String(a.date).localeCompare(String(b.date)))
      .map((appointment) => ({
        date: appointment.date,
        title: clip(appointment.title, 90),
        provider: clip(appointment.provider, 60),
        location: clip(appointment.location, 60),
      })),
    concerns: visits.filter((visit) => visit.concerns).map((visit) => ({ date: visit.date, text: visit.concerns })),
    followUps: visits.filter((visit) => visit.followUp).map((visit) => ({ date: visit.date, text: visit.followUp })),
    strategy: strategy
      ? { summary: clip(strategy.summary, 500), adjustments: (strategy.adjustments || []).slice(0, 6) }
      : null,
  };
}