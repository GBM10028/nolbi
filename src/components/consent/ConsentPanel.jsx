import { ShieldCheck } from "lucide-react";
import ConsentForm from "@/components/consent/ConsentForm";
import { useClientData } from "@/lib/useClientData";
import { CONSENT_KINDS, useConsent } from "@/lib/useConsent";

const HANDLING = [
  "No raw audio is stored. Speech is turned into words in the browser, and only the words kept in a visit note are saved.",
  "Room photos are used only for the check, then kept in private storage — never shown in the app and never given a public link. Only the findings go into the record.",
  "Screening notes stay inside the client's record for a licensed clinician to interpret. They are never sent to the AI.",
  "Records are visible to the caregiver who created them and to organization admins. Only admins can delete a client, a medication or a visit note.",
];

export default function ConsentPanel() {
  const { client } = useClientData();
  const { clientId, records, has, loading, reload } = useConsent();
  const latest = (kind) => records.find((record) => record.kind === kind);

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-semibold">Consent</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Written consent is required before the microphone, the camera or the care record is used for{" "}
              {client?.preferred_name || client?.first_name || "the client"}.
            </p>
          </div>
        </div>

        <ul className="mt-4 space-y-2">
          {CONSENT_KINDS.map((kind) => {
            const record = latest(kind.value);
            return (
              <li key={kind.value} className="flex items-start justify-between gap-3 rounded-lg border border-border p-3">
                <div>
                  <p className="text-sm font-semibold">{kind.label}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{kind.detail}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    record ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {record ? "Granted" : "Not recorded"}
                </span>
              </li>
            );
          })}
        </ul>

        {loading ? null : (
          <div className="mt-4">
            <ConsentForm
              clientId={clientId}
              defaultName={client?.healthcare_proxy || ""}
              onSaved={reload}
            />
          </div>
        )}

        {has("audio") || has("camera") || has("data") ? (
          <p className="mt-3 text-xs text-muted-foreground">
            Recorded by{" "}
            {[latest("audio"), latest("camera"), latest("data")].filter(Boolean)[0]?.granted_by}
            {" · "}
            {new Date(
              [latest("audio"), latest("camera"), latest("data")].filter(Boolean)[0]?.granted_at || Date.now(),
            ).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </p>
        ) : null}
      </section>

      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">How data is handled</h2>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground">
          {HANDLING.map((line) => (
            <li key={line}>· {line}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}