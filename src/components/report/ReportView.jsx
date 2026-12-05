import { CalendarDays, CheckCircle2, MessageSquare, Pill, Stethoscope } from "lucide-react";
import { shortDate } from "@/lib/reports";

function Section({ icon: Icon, title, children }) {
  return (
    <section className="border-t border-border pt-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <Icon className="h-4 w-4 text-primary" />
        {title}
      </h3>
      <div className="mt-2 space-y-2">{children}</div>
    </section>
  );
}

function Metric({ value, label }) {
  return (
    <div className="rounded-xl border border-border bg-background px-3 py-2.5">
      <p className="font-display text-2xl font-semibold leading-none">{value}</p>
      <p className="mt-1 text-[11px] leading-tight text-muted-foreground">{label}</p>
    </div>
  );
}

export default function ReportView({ report }) {
  return (
    <article className="space-y-4">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">Monthly care report</p>
        <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight">{report.monthLabel}</h2>
        <p className="text-sm text-muted-foreground">
          {report.clientName} · generated {shortDate(report.generatedAt)}
        </p>
      </header>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Metric value={report.visitCount} label="Visits recorded" />
        <Metric value={`${report.tasks.completed}/${report.tasks.total}`} label="Care tasks done" />
        <Metric value={report.medTotals.taken} label="Medications observed" />
        <Metric value={report.medTotals.notTaken} label="Not taken" />
      </div>

      <Section icon={Stethoscope} title="Visits">
        {report.visits.length === 0 ? (
          <p className="text-sm text-muted-foreground">No visits recorded this month.</p>
        ) : (
          report.visits.map((visit) => (
            <div key={`${visit.date}-${visit.caregiver}`} className="rounded-xl border border-border bg-background p-3">
              <p className="text-sm font-semibold">
                {shortDate(visit.date)}
                {visit.caregiver ? <span className="font-normal text-muted-foreground"> · {visit.caregiver}</span> : null}
              </p>
              <p className="mt-1 text-sm leading-relaxed">{visit.summary || "No summary recorded."}</p>
              {visit.changes ? <p className="mt-1 text-xs text-muted-foreground">Changes: {visit.changes}</p> : null}
              {visit.followUp ? <p className="mt-1 text-xs text-muted-foreground">Follow up: {visit.followUp}</p> : null}
            </div>
          ))
        )}
      </Section>

      <Section icon={Pill} title="Medication observations">
        {report.medications.length === 0 ? (
          <p className="text-sm text-muted-foreground">No medication observations this month.</p>
        ) : (
          report.medications.map((row) => (
            <p key={row.name} className="flex items-center justify-between gap-3 text-sm">
              <span className="font-medium">{row.name}</span>
              <span className="text-muted-foreground">
                {row.taken} taken · {row.notTaken} not taken
              </span>
            </p>
          ))
        )}
      </Section>

      <Section icon={CalendarDays} title="Appointments">
        {report.appointments.length === 0 ? (
          <p className="text-sm text-muted-foreground">No appointments this month.</p>
        ) : (
          report.appointments.map((appointment) => (
            <p key={`${appointment.date}-${appointment.title}`} className="text-sm">
              <span className="font-medium">{shortDate(appointment.date)}</span> · {appointment.title}
              {appointment.provider ? <span className="text-muted-foreground"> ({appointment.provider})</span> : null}
            </p>
          ))
        )}
      </Section>

      {report.concerns.length ? (
        <Section icon={MessageSquare} title="Concerns raised">
          {report.concerns.map((concern) => (
            <p key={`${concern.date}-${concern.text}`} className="text-sm leading-relaxed">
              <span className="font-medium">{shortDate(concern.date)}</span> · {concern.text}
            </p>
          ))}
        </Section>
      ) : null}

      {report.strategy ? (
        <Section icon={CheckCircle2} title="Communication plan">
          <p className="text-sm leading-relaxed">{report.strategy.summary}</p>
          {report.strategy.adjustments.map((item) => (
            <p key={item} className="text-xs text-muted-foreground">
              • {item}
            </p>
          ))}
        </Section>
      ) : null}

      <p className="border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
        Draft output is reviewed by a clinician before it enters the care record. This report does not diagnose or
        replace clinical judgement.
      </p>
    </article>
  );
}