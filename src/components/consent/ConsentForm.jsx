import { useState } from "react";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { CONSENT_KINDS } from "@/lib/useConsent";

const RELATIONSHIPS = [
  { value: "client", label: "The client" },
  { value: "proxy", label: "Healthcare proxy" },
  { value: "family", label: "Family member" },
  { value: "guardian", label: "Legal guardian" },
];

export default function ConsentForm({ clientId, defaultName = "", onSaved }) {
  const [name, setName] = useState(defaultName);
  const [relationship, setRelationship] = useState("proxy");
  const [method, setMethod] = useState("written");
  const [kinds, setKinds] = useState([]);
  const [saving, setSaving] = useState(false);

  const toggle = (kind) =>
    setKinds((current) => (current.includes(kind) ? current.filter((item) => item !== kind) : [...current, kind]));

  const save = async () => {
    if (!name.trim() || kinds.length === 0) return;
    setSaving(true);
    for (const kind of kinds) {
      await base44.entities.ConsentRecord.create({
        client_id: clientId || "",
        kind,
        granted_by: name.trim(),
        relationship,
        method,
        granted_at: new Date().toISOString(),
      });
    }
    setSaving(false);
    setKinds([]);
    await onSaved();
  };

  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <p className="text-sm font-semibold">Record consent</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Consent is required before the microphone or camera is used, and before care data is stored.
      </p>

      <label className="mt-3 block text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
        Who is giving consent
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Full name"
          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-card px-3 text-sm font-normal normal-case tracking-normal text-foreground outline-none focus:ring-2 focus:ring-ring"
        />
      </label>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          Relationship
          <select
            value={relationship}
            onChange={(event) => setRelationship(event.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-card px-3 text-sm font-normal normal-case tracking-normal text-foreground outline-none focus:ring-2 focus:ring-ring"
          >
            {RELATIONSHIPS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          How
          <select
            value={method}
            onChange={(event) => setMethod(event.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-card px-3 text-sm font-normal normal-case tracking-normal text-foreground outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="written">Written and signed</option>
            <option value="verbal">Verbal, witnessed</option>
          </select>
        </label>
      </div>

      <div className="mt-3 space-y-2">
        {CONSENT_KINDS.map((kind) => (
          <button
            key={kind.value}
            type="button"
            onClick={() => toggle(kind.value)}
            className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors ${
              kinds.includes(kind.value) ? "border-primary bg-primary/5" : "border-border"
            }`}
          >
            <span
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-[11px] font-bold ${
                kinds.includes(kind.value) ? "border-primary bg-primary text-primary-foreground" : "border-input"
              }`}
            >
              {kinds.includes(kind.value) ? "✓" : ""}
            </span>
            <span>
              <span className="block text-sm font-semibold">{kind.label}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">{kind.detail}</span>
            </span>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={save}
        disabled={saving || !name.trim() || kinds.length === 0}
        className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Save consent
      </button>
    </div>
  );
}