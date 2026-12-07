import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Check, Loader2, ShieldCheck } from "lucide-react";
import AppNav from "@/components/AppNav";
import { base44 } from "@/api/base44Client";
import { approveClientProfile } from "@/lib/approvals";
import { invalidateCurrentClient } from "@/lib/currentClient";
import { LANGUAGES } from "@/lib/languages";
import { useClientData } from "@/lib/useClientData";

export const Route = createFileRoute("/_authed/profile")({
  head: () => ({ meta: [{ title: "Client profile — NOLBI" }] }),
  component: ProfilePage,
});

const TEXT_FIELDS = [
  { key: "preferred_name", label: "Preferred name" },
  { key: "hobbies", label: "Hobbies and interests", rows: 2 },
  { key: "family", label: "Family", rows: 2 },
  { key: "culture", label: "Culture" },
  { key: "faith", label: "Faith" },
  { key: "diet", label: "Food and diet" },
  { key: "living_situation", label: "Living situation" },
];

const CLINICAL_FIELDS = [
  { key: "diagnoses", label: "Diagnoses", rows: 2 },
  { key: "allergies", label: "Allergies" },
  { key: "mobility", label: "Mobility and falls" },
  { key: "hearing_notes", label: "Hearing and amplification", rows: 2 },
  { key: "emergency_contact", label: "Emergency contact" },
];

function Input({ field, value, onChange }) {
  const shared =
    "mt-1 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring";
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{field.label}</span>
      {field.rows ? (
        <textarea
          rows={field.rows}
          value={value || ""}
          onChange={(event) => onChange(field.key, event.target.value)}
          className={shared}
        />
      ) : (
        <input
          value={value || ""}
          onChange={(event) => onChange(field.key, event.target.value)}
          className={shared}
        />
      )}
    </label>
  );
}

function Card({ title, children }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="text-base font-semibold">{title}</h2>
      <div className="mt-4 space-y-3">{children}</div>
    </section>
  );
}

function ProfilePage() {
  const { client, loading, reload } = useClientData();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const approveOnServer = useServerFn(approveClientProfile);

  useEffect(() => {
    if (loading || form) return;
    setForm(
      client || {
        first_name: "",
        language: "es",
        caregiver_language: "en",
        output_mode: "both",
        status: "draft",
      },
    );
  }, [client, form, loading]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!form) return null;

  const set = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setSaved(false);
  };

  const save = async () => {
    setSaving(true);
    const payload = { ...form };
    delete payload.id;
    delete payload.created_by_id;
    delete payload.created_date;
    delete payload.updated_date;
    // Approval is a server decision, never carried in from the form.
    delete payload.status;
    delete payload.approved_by;
    delete payload.approved_at;
    if (client?.id) await base44.entities.Client.update(client.id, payload);
    else await base44.entities.Client.create({ ...payload, status: "draft" });
    invalidateCurrentClient();
    await reload();
    setSaving(false);
    setSaved(true);
  };

  const approve = async () => {
    if (!client?.id) return;
    setError("");
    try {
      const result = await approveOnServer({ data: { id: client.id } });
      invalidateCurrentClient();
      await reload();
      setForm((current) => ({ ...current, status: "approved", approved_at: result?.approved_at }));
    } catch {
      setError("That approval didn't go through. Only an authorized reviewer can approve the profile.");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-2.5">
          <Link
            to="/device"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary"
            aria-label="Back to the client screen"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <p className="min-w-0 flex-1 truncate text-sm font-semibold">Client profile</p>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${
              form.status === "approved" ? "bg-primary/12 text-primary" : "bg-secondary text-secondary-foreground"
            }`}
          >
            {form.status === "approved" ? <Check className="h-3 w-3" /> : null}
            {form.status || "draft"}
          </span>
        </div>
        <div className="mx-auto max-w-3xl px-3 pb-2">
          <AppNav />
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-5 pb-28">
        <Card title="Who they are">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">First name</span>
            <input
              value={form.first_name || ""}
              onChange={(event) => set("first_name", event.target.value)}
              className="mt-1 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Age</span>
            <input
              type="number"
              value={form.age || ""}
              onChange={(event) => set("age", Number(event.target.value))}
              className="mt-1 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </label>
          {TEXT_FIELDS.map((field) => (
            <Input key={field.key} field={field} value={form[field.key]} onChange={set} />
          ))}
        </Card>

        <Card title="How they hear and read">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Client language</span>
              <select
                value={form.language || "es"}
                onChange={(event) => set("language", event.target.value)}
                className="mt-1 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
              >
                {LANGUAGES.map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.native}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Caregiver language</span>
              <select
                value={form.caregiver_language || "en"}
                onChange={(event) => set("caregiver_language", event.target.value)}
                className="mt-1 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
              >
                {LANGUAGES.map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Deliver words as</span>
            <div className="mt-1.5 flex gap-2">
              {[
                { value: "read", label: "Read" },
                { value: "listen", label: "Listen" },
                { value: "both", label: "Both" },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => set("output_mode", option.value)}
                  className={`min-h-[44px] flex-1 rounded-xl border text-sm font-medium transition-colors ${
                    form.output_mode === option.value
                      ? "border-primary bg-primary/12"
                      : "border-border text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {CLINICAL_FIELDS.map((field) => (
            <Input key={field.key} field={field} value={form[field.key]} onChange={set} />
          ))}
        </Card>

        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Clinician approval
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Every clinical field stays a draft until an RN or social worker approves the profile. Screening results
            are interpreted by a licensed clinician only.
          </p>
          {form.approved_at ? (
            <p className="mt-3 text-xs text-muted-foreground">
              Approved {new Date(form.approved_at).toLocaleDateString("en-US")} · {form.approved_by}
            </p>
          ) : null}
          {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
          <button
            type="button"
            onClick={approve}
            disabled={form.status === "approved" || !client?.id}
            className="mt-4 min-h-[44px] rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-40"
          >
            {form.status === "approved" ? "Approved" : "Approve as RN"}
          </button>
        </section>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <p className="text-xs text-muted-foreground">{saved ? "Saved." : "Changes save to this device's record."}</p>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="min-h-[44px] rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save profile"}
          </button>
        </div>
      </div>
    </div>
  );
}