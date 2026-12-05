import { useEffect, useState } from "react";
import { Check, ShieldAlert, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { todayKey } from "@/lib/useClientData";
import { queueWrite, readCache, writeCache } from "@/lib/offline";
import { useConnection } from "@/lib/useConnection";

function recordedTime(log) {
  if (!log?.noted_at) return "";
  return new Date(log.noted_at).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Los_Angeles",
  });
}

/**
 * What a caregiver who cannot give medications sees instead: the same list as a
 * reminder schedule, without doses, plus a record of whether they saw it taken.
 */
export default function MedicationReminders({ meds, clientId, caregiverName }) {
  const today = todayKey();
  const [logs, setLogs] = useState({});
  const [savingId, setSavingId] = useState("");
  const [queued, setQueued] = useState(false);
  const { offline } = useConnection();
  const cacheKey = `medlogs:${clientId}:${today}`;

  useEffect(() => {
    if (!clientId) return;
    let active = true;
    const cached = readCache(`medlogs:${clientId}:${today}`);
    if (cached) setLogs(cached);
    if (offline) return;
    base44.entities.MedicationLog.filter({ client_id: clientId, date: today }, { limit: 50 })
      .then((page) => {
        if (!active) return;
        const byMedication = {};
        for (const log of page.items || []) byMedication[log.medication_id] = log;
        setLogs(byMedication);
        writeCache(`medlogs:${clientId}:${today}`, byMedication);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [clientId, today, offline]);

  const record = async (med, status) => {
    if (!clientId) return;
    setSavingId(med.id);
    const fields = { status, noted_by: caregiverName || "", noted_at: new Date().toISOString() };
    const existing = logs[med.id];
    const isLocal = !existing?.id || String(existing.id).startsWith("local-");
    const localRecord = {
      ...(existing || {}),
      ...fields,
      id: existing?.id || `local-${med.id}-${today}`,
      client_id: clientId,
      medication_id: med.id,
      medication_name: med.name,
      date: today,
    };

    const keepOnDevice = () => {
      const next = { ...logs, [med.id]: localRecord };
      setLogs(next);
      writeCache(cacheKey, next);
      const { id, ...payload } = localRecord;
      queueWrite({
        clientKey: `medlog:${clientId}:${med.id}:${today}`,
        entity: "MedicationLog",
        method: isLocal ? "create" : "update",
        recordId: isLocal ? undefined : existing.id,
        data: isLocal ? payload : fields,
      });
      setQueued(true);
    };

    if (offline) {
      keepOnDevice();
      setSavingId("");
      return;
    }

    try {
      const { id, ...payload } = localRecord;
      const saved = isLocal
        ? await base44.entities.MedicationLog.create(payload)
        : await base44.entities.MedicationLog.update(existing.id, fields);
      const next = { ...logs, [med.id]: saved };
      setLogs(next);
      writeCache(cacheKey, next);
      setQueued(false);
    } catch {
      keepOnDevice();
    } finally {
      setSavingId("");
    }
  };

  return (
    <div className="mt-3 space-y-2">
      <div className="rounded-xl border border-primary/30 bg-primary/8 p-3.5">
        <p className="flex items-center gap-2 text-sm font-semibold text-primary">
          <ShieldAlert className="h-4 w-4" />
          Reminder only
        </p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Prompt the client at these times and record whether you saw them take it. Do not hand out, adjust or give
          doses — the RN or a medication-authorized caregiver handles that.
        </p>
      </div>

      {queued ? (
        <p className="text-xs font-medium text-primary">
          Saved on this device — it will sync as soon as the signal comes back.
        </p>
      ) : null}

      {meds.length === 0 ? (
        <p className="text-sm text-muted-foreground">No medications recorded yet.</p>
      ) : (
        <ul className="space-y-2">
          {meds.map((med) => {
            const log = logs[med.id];
            const saving = savingId === med.id;
            return (
              <li key={med.id} className="rounded-xl border border-border bg-background p-3.5">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-semibold">{med.name}</p>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Reminder only
                  </span>
                </div>
                {med.schedule ? <p className="mt-1 text-xs text-muted-foreground">{med.schedule}</p> : null}

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => record(med, "taken")}
                    aria-label={`Saw ${med.name} taken today`}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                      log?.status === "taken"
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-muted-foreground hover:border-primary/40"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Saw them take it
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => record(med, "not_taken")}
                    aria-label={`Did not take ${med.name} today`}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                      log?.status === "not_taken"
                        ? "border-destructive bg-destructive text-destructive-foreground"
                        : "border-border text-muted-foreground hover:border-destructive/40"
                    }`}
                  >
                    <X className="h-3.5 w-3.5" />
                    Didn't take
                  </button>
                  {log ? (
                    <span className="text-xs text-muted-foreground">
                      {log.status === "taken" ? "Taken" : "Not taken"} · {recordedTime(log)}
                      {log.noted_by ? ` · ${log.noted_by}` : ""}
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">Not recorded today</span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}