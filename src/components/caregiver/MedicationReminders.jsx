import { ShieldAlert } from "lucide-react";

/**
 * What a caregiver who cannot give medications sees instead: the same list as a
 * reminder schedule, without doses or administration steps.
 */
export default function MedicationReminders({ meds }) {
  return (
    <div className="mt-3 space-y-2">
      <div className="rounded-xl border border-primary/30 bg-primary/8 p-3.5">
        <p className="flex items-center gap-2 text-sm font-semibold text-primary">
          <ShieldAlert className="h-4 w-4" />
          Reminder only
        </p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Prompt the client at these times. Do not hand out, adjust or give doses — the RN or a medication-authorized
          caregiver handles that.
        </p>
      </div>

      {meds.length === 0 ? (
        <p className="text-sm text-muted-foreground">No medications recorded yet.</p>
      ) : (
        <ul className="space-y-2">
          {meds.map((med) => (
            <li key={med.id} className="rounded-xl border border-border bg-background p-3.5">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm font-semibold">{med.name}</p>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Reminder only
                </span>
              </div>
              {med.schedule ? <p className="mt-1 text-xs text-muted-foreground">{med.schedule}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}