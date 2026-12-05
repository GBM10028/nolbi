import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { FileText, Loader2, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { draftVisitNote } from "@/lib/server-fns";
import { todayKey } from "@/lib/useClientData";

const EMPTY_DRAFT = { summary: "", concerns: "", mood: "", changes: "", follow_up: "" };

export default function VisitNotes({ client, tasks, notes, reload, caregiverName }) {
  const [raw, setRaw] = useState("");
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const draftNote = useServerFn(draftVisitNote);

  const generate = async () => {
    if (!raw.trim()) {
      setError("Jot down what happened in the visit first.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const result = await draftNote({
        data: {
          client_name: client.preferred_name || client.first_name,
          caregiver_name: caregiverName || "Caregiver",
          language: "English",
          tasks: tasks.map((task) => task.title),
          transcript: [raw.trim()],
        },
      });
      setDraft({ ...EMPTY_DRAFT, ...result });
    } catch {
      setError("The draft didn't come back. You can still write the note by hand.");
      setDraft({ ...EMPTY_DRAFT, summary: raw.trim() });
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    await base44.entities.VisitNote.create({
      client_id: client.id,
      client_name: client.preferred_name || client.first_name,
      caregiver_name: caregiverName || "Caregiver",
      visit_date: todayKey(),
      summary: draft.summary,
      concerns: draft.concerns,
      mood: draft.mood,
      changes: draft.changes,
      follow_up: draft.follow_up,
      tasks_done: (draft.tasks_done || []).length
        ? draft.tasks_done
        : tasks.filter((task) => task.done && task.done_date === todayKey()).map((task) => task.title),
      transcript: raw.trim(),
      status: "submitted",
    });
    setSaving(false);
    setDraft(null);
    setRaw("");
    await reload();
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="text-base font-semibold">Visit note</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Write a few plain words about the visit. The device drafts the note; you review it before it reaches the RN.
      </p>

      <textarea
        value={raw}
        onChange={(event) => setRaw(event.target.value)}
        rows={3}
        placeholder="e.g. Helped her shower and dress. Ate half her lunch. Said her knee hurt more than usual."
        className="mt-4 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm leading-relaxed outline-none focus:ring-2 focus:ring-ring"
      />

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={generate}
          disabled={busy}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {busy ? "Drafting…" : "Draft the note"}
        </button>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
      </div>

      {draft ? (
        <div className="mt-5 space-y-3 rounded-xl border border-border bg-background p-4">
          {[
            ["summary", "What happened"],
            ["mood", "Mood"],
            ["changes", "Changes in condition"],
            ["concerns", "Concerns"],
            ["follow_up", "Follow up"],
          ].map(([key, label]) => (
            <label key={key} className="block">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{label}</span>
              <textarea
                value={draft[key] || ""}
                onChange={(event) => setDraft((current) => ({ ...current, [key]: event.target.value }))}
                rows={2}
                className="mt-1 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm leading-relaxed outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
          ))}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="min-h-[44px] rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save and send to RN"}
            </button>
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="min-h-[44px] rounded-xl border border-border px-4 text-sm font-semibold"
            >
              Discard
            </button>
          </div>
        </div>
      ) : null}

      {notes.length ? (
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Recent notes</p>
          <ul className="mt-2 space-y-2">
            {notes.slice(0, 5).map((note) => (
              <li key={note.id} className="rounded-xl border border-border bg-background p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <FileText className="h-3.5 w-3.5" />
                    {note.visit_date}
                  </span>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-secondary-foreground">
                    {note.status}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed">{note.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}