import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, Loader2, Smartphone, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { draftCommunicationStrategy } from "@/lib/server-fns";
import { approveCareStrategy } from "@/lib/approvals";
import { progressSentence, summariseProgress } from "@/lib/progress";
import { usePreferences } from "@/lib/preferences";

const MODE_LABEL = { read: "Read only", listen: "Listen only", both: "Read and listen" };

function profileText(client) {
  return [
    `${client.preferred_name || client.first_name}, age ${client.age || "unknown"}.`,
    `Client language ${client.language}, caregiver language ${client.caregiver_language}.`,
    client.hearing_notes && `Hearing: ${client.hearing_notes}`,
    client.literacy_notes && `Reading: ${client.literacy_notes}`,
    client.mobility && `Mobility: ${client.mobility}`,
    client.diagnoses && `Diagnoses: ${client.diagnoses}`,
    client.allergies && `Allergies: ${client.allergies}`,
    client.culture && `Culture: ${client.culture}`,
    client.faith && `Faith: ${client.faith}`,
    client.family && `Family: ${client.family}`,
    client.living_situation && `Living situation: ${client.living_situation}`,
    client.hobbies && `Enjoys: ${client.hobbies}`,
    client.life_story && `Life story: ${client.life_story}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export default function StrategyCard({ client, tasks, strategies = [], reload }) {
  const draftStrategy = useServerFn(draftCommunicationStrategy);
  const approveOnServer = useServerFn(approveCareStrategy);
  const { setPref } = usePreferences();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [applied, setApplied] = useState(false);

  const latest = strategies[0] || null;

  if (!client) return null;

  const adjust = async () => {
    setError("");
    setApplied(false);
    setBusy(true);
    try {
      const progress = summariseProgress(tasks);
      const result = await draftStrategy({
        data: {
          profile: profileText(client),
          progress: progressSentence(progress),
          language: client.caregiver_language || "en",
          previous: latest?.summary,
        },
      });
      await base44.entities.CareStrategy.create({
        client_id: client.id,
        summary: result.summary,
        adjustments: result.adjustments,
        clinical_focus: result.clinical_focus,
        psychosocial_focus: result.psychosocial_focus,
        progress_note: result.progress_note,
        output_mode: result.output_mode,
        text_scale: result.text_scale,
        speech_rate: result.speech_rate,
        status: "draft",
      });
      await reload();
    } catch {
      setError("The strategy didn't come back. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  const approve = async () => {
    setError("");
    try {
      await approveOnServer({ data: { id: latest.id } });
      await reload();
    } catch {
      setError("That approval didn't go through. Only an authorized reviewer can approve the strategy.");
    }
  };

  const applyToDevice = () => {
    setPref({
      outputMode: latest.output_mode || "both",
      textScale: latest.text_scale || 1.15,
      speechRate: latest.speech_rate || 0.9,
    });
    setApplied(true);
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <Sparkles className="h-4 w-4 text-primary" />
            Communication strategy
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Built from the profile and this week's progress. The caregiver applies it; the clinician approves it.
          </p>
        </div>
        <button
          type="button"
          onClick={adjust}
          disabled={busy}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {busy ? "Adjusting…" : latest ? "Adjust again" : "Adjust with AI"}
        </button>
      </div>

      {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}

      {!latest ? (
        <p className="mt-4 rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
          No strategy yet. Adjust once to see how the device should speak, show and pace words for this client.
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-secondary-foreground">
              {MODE_LABEL[latest.output_mode] || MODE_LABEL.both}
            </span>
            <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              Text size {Math.round((latest.text_scale || 1.15) * 100)}%
            </span>
            <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              Pace {Math.round((latest.speech_rate || 0.9) * 100)}%
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                latest.status === "approved" ? "bg-primary/12 text-primary" : "bg-secondary text-secondary-foreground"
              }`}
            >
              {latest.status}
            </span>
          </div>

          <p className="text-sm leading-relaxed">{latest.summary}</p>

          {latest.adjustments?.length ? (
            <ul className="space-y-1.5">
              {latest.adjustments.map((item) => (
                <li key={item} className="flex gap-2 text-sm leading-relaxed text-muted-foreground">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {item}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="grid gap-2 sm:grid-cols-2">
            {latest.clinical_focus ? (
              <div className="rounded-xl border border-border bg-background p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Watch and report</p>
                <p className="mt-1 text-sm leading-relaxed">{latest.clinical_focus}</p>
              </div>
            ) : null}
            {latest.psychosocial_focus ? (
              <div className="rounded-xl border border-border bg-background p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Mood and connection</p>
                <p className="mt-1 text-sm leading-relaxed">{latest.psychosocial_focus}</p>
              </div>
            ) : null}
          </div>

          {latest.progress_note ? (
            <p className="text-xs leading-relaxed text-muted-foreground">{latest.progress_note}</p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={applyToDevice}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold transition-colors hover:border-primary/40"
            >
              <Smartphone className="h-4 w-4" />
              Use on this device
            </button>
            {latest.status !== "approved" ? (
              <button
                type="button"
                onClick={approve}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold text-primary transition-colors hover:bg-secondary"
              >
                <Check className="h-4 w-4" />
                Approve
              </button>
            ) : null}
            {applied ? <p className="self-center text-xs text-muted-foreground">Applied to the device.</p> : null}
          </div>
        </div>
      )}
    </section>
  );
}