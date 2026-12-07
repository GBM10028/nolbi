import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Check, Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import AppNav from "@/components/AppNav";
import ProgressPanel from "@/components/caregiver/ProgressPanel";
import StrategyCard from "@/components/caregiver/StrategyCard";
import { base44 } from "@/api/base44Client";
import { draftCarePlan } from "@/lib/server-fns";
import { approveCareTask, approveMedication } from "@/lib/approvals";
import { useClientData } from "@/lib/useClientData";
import { useMedicationAccess } from "@/lib/useMedicationAccess";
import MedicationLimitNotice from "@/components/caregiver/MedicationLimitNotice";

export const Route = createFileRoute("/_authed/plan")({
  head: () => ({ meta: [{ title: "Care plan — NOLBI" }] }),
  component: PlanPage,
});

const CATEGORIES = [
  { value: "adl", label: "ADL" },
  { value: "iadl", label: "IADL" },
  { value: "health", label: "Health" },
  { value: "safety", label: "Safety" },
  { value: "social", label: "Social" },
];

const TIMES = [
  { value: "morning", label: "Morning" },
  { value: "midday", label: "Midday" },
  { value: "evening", label: "Evening" },
  { value: "any", label: "Any time" },
];

function Badge({ children, tone = "muted" }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
        tone === "primary" ? "bg-primary/12 text-primary" : "bg-secondary text-secondary-foreground"
      }`}
    >
      {children}
    </span>
  );
}

function PlanPage() {
  const { client, tasks, meds, strategies, loading, reload } = useClientData();
  const { allowed: canProvideMeds } = useMedicationAccess();
  const [busy, setBusy] = useState(false);
  const [addingTask, setAddingTask] = useState(false);
  const [addingMed, setAddingMed] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: "", category: "adl", time_of_day: "morning", instructions: "" });
  const [medForm, setMedForm] = useState({ name: "", dose: "", schedule: "", purpose: "" });
  const [error, setError] = useState("");

  const draftPlan = useServerFn(draftCarePlan);
  const approveTaskOnServer = useServerFn(approveCareTask);
  const approveMedOnServer = useServerFn(approveMedication);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  const generate = async () => {
    if (!client) return;
    setError("");
    setBusy(true);
    try {
      const profile = [
        `Client: ${client.preferred_name || client.first_name}, age ${client.age || "unknown"}.`,
        client.diagnoses && `Diagnoses: ${client.diagnoses}.`,
        client.mobility && `Mobility: ${client.mobility}.`,
        client.hearing_notes && `Hearing: ${client.hearing_notes}.`,
        client.hobbies && `Enjoys: ${client.hobbies}.`,
        client.diet && `Food: ${client.diet}.`,
      ]
        .filter(Boolean)
        .join(" ");

      const result = await draftPlan({ data: { profile, language: client.language || "es" } });
      if (!result?.tasks?.length) {
        setError("No tasks came back. Try again, or add tasks by hand.");
        return;
      }
      await base44.entities.CareTask.bulkCreate(
        result.tasks.map((task) => ({
          client_id: client.id,
          title: task.title,
          category: task.category,
          time_of_day: task.time_of_day,
          instructions: task.instructions,
          assigned_to: task.assigned_to,
          status: "draft",
        })),
      );
      await reload();
    } catch {
      setError("The draft didn't come back. You can add tasks by hand.");
    } finally {
      setBusy(false);
    }
  };

  const approveTask = async (task) => {
    setError("");
    try {
      await approveTaskOnServer({ data: { id: task.id } });
      await reload();
    } catch {
      setError("That approval didn't go through. Only an authorized reviewer can approve care plan items.");
    }
  };

  const removeTask = async (task) => {
    await base44.entities.CareTask.delete(task.id);
    await reload();
  };

  const addTask = async () => {
    if (!taskForm.title.trim()) return;
    await base44.entities.CareTask.create({
      ...taskForm,
      client_id: client?.id,
      status: "draft",
      assigned_to: "caregiver",
    });
    setTaskForm({ title: "", category: "adl", time_of_day: "morning", instructions: "" });
    setAddingTask(false);
    await reload();
  };

  const approveMed = async (med) => {
    setError("");
    try {
      await approveMedOnServer({ data: { id: med.id } });
      await reload();
    } catch {
      setError("That approval didn't go through. Only a medication-authorized caregiver or the RN can approve it.");
    }
  };

  const addMed = async () => {
    if (!medForm.name.trim()) return;
    await base44.entities.Medication.create({ ...medForm, client_id: client?.id, status: "draft" });
    setMedForm({ name: "", dose: "", schedule: "", purpose: "" });
    setAddingMed(false);
    await reload();
  };

  const field =
    "w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring";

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
          <p className="min-w-0 flex-1 truncate text-sm font-semibold">
            Care plan{client ? ` · ${client.preferred_name || client.first_name}` : ""}
          </p>
        </div>
        <div className="mx-auto max-w-3xl px-3 pb-2">
          <AppNav />
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-5">
        <section className="rounded-2xl border border-border bg-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">Tasks</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Drafted tasks stay marked draft until an RN approves them.
              </p>
            </div>
            <button
              type="button"
              onClick={generate}
              disabled={busy || !client}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {busy ? "Drafting…" : "Draft with AI"}
            </button>
          </div>

          {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}

          <ul className="mt-4 space-y-2">
            {tasks.length === 0 ? (
              <li className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
                No tasks yet.
              </li>
            ) : null}
            {tasks.map((task) => (
              <li key={task.id} className="rounded-xl border border-border bg-background p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{task.title}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <Badge>{task.category}</Badge>
                      <Badge>{task.time_of_day}</Badge>
                      <Badge tone={task.status === "approved" ? "primary" : "muted"}>{task.status}</Badge>
                    </div>
                    {task.instructions ? (
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{task.instructions}</p>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    {task.status !== "approved" ? (
                      <button
                        type="button"
                        onClick={() => approveTask(task)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-primary transition-colors hover:bg-secondary"
                        aria-label="Approve task"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => removeTask(task)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-destructive"
                      aria-label="Remove task"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {addingTask ? (
            <div className="mt-3 space-y-2 rounded-xl border border-border bg-background p-3.5">
              <input
                value={taskForm.title}
                onChange={(event) => setTaskForm({ ...taskForm, title: event.target.value })}
                placeholder="Task title"
                className={field}
              />
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((category) => (
                  <button
                    key={category.value}
                    type="button"
                    onClick={() => setTaskForm({ ...taskForm, category: category.value })}
                    className={`min-h-[40px] rounded-lg border px-3 text-xs font-semibold ${
                      taskForm.category === category.value ? "border-primary bg-primary/12" : "border-border text-muted-foreground"
                    }`}
                  >
                    {category.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {TIMES.map((time) => (
                  <button
                    key={time.value}
                    type="button"
                    onClick={() => setTaskForm({ ...taskForm, time_of_day: time.value })}
                    className={`min-h-[40px] rounded-lg border px-3 text-xs font-semibold ${
                      taskForm.time_of_day === time.value ? "border-primary bg-primary/12" : "border-border text-muted-foreground"
                    }`}
                  >
                    {time.label}
                  </button>
                ))}
              </div>
              <textarea
                rows={2}
                value={taskForm.instructions}
                onChange={(event) => setTaskForm({ ...taskForm, instructions: event.target.value })}
                placeholder="How to do it, in plain words"
                className={field}
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={addTask}
                  className="min-h-[44px] rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
                >
                  Add task
                </button>
                <button
                  type="button"
                  onClick={() => setAddingTask(false)}
                  className="min-h-[44px] rounded-xl border border-border px-4 text-sm font-semibold"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAddingTask(true)}
              className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold text-muted-foreground transition-colors hover:border-primary/40"
            >
              <Plus className="h-4 w-4" />
              Add a task
            </button>
          )}
        </section>

        <ProgressPanel tasks={tasks} />

        <StrategyCard client={client} tasks={tasks} strategies={strategies} reload={reload} />

        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-base font-semibold">Medications</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The RN confirms each medication before it is read aloud to the client.
          </p>

          {!canProvideMeds ? (
            <div className="mt-3">
              <MedicationLimitNotice note="This caregiver is marked as not providing medications, so the list is read-only here. The RN or a medication-authorized caregiver manages it." />
            </div>
          ) : null}

          <ul className="mt-4 space-y-2">
            {meds.length === 0 ? (
              <li className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
                No medications yet.
              </li>
            ) : null}
            {meds.map((med) => (
              <li key={med.id} className="rounded-xl border border-border bg-background p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">
                      {med.name}
                      {med.dose ? <span className="font-normal text-muted-foreground"> · {med.dose}</span> : null}
                    </p>
                    {med.schedule ? <p className="mt-1 text-xs text-muted-foreground">{med.schedule}</p> : null}
                    {med.purpose ? <p className="mt-1 text-sm leading-relaxed">{med.purpose}</p> : null}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Badge tone={med.status === "approved" ? "primary" : "muted"}>{med.status}</Badge>
                    {canProvideMeds && med.status !== "approved" ? (
                      <button
                        type="button"
                        onClick={() => approveMed(med)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-primary transition-colors hover:bg-secondary"
                        aria-label="Approve medication"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {!canProvideMeds ? null : addingMed ? (
            <div className="mt-3 space-y-2 rounded-xl border border-border bg-background p-3.5">
              <input
                value={medForm.name}
                onChange={(event) => setMedForm({ ...medForm, name: event.target.value })}
                placeholder="Medication name"
                className={field}
              />
              <input
                value={medForm.dose}
                onChange={(event) => setMedForm({ ...medForm, dose: event.target.value })}
                placeholder="Dose (e.g. 5 mg)"
                className={field}
              />
              <input
                value={medForm.schedule}
                onChange={(event) => setMedForm({ ...medForm, schedule: event.target.value })}
                placeholder="When (e.g. every morning with food)"
                className={field}
              />
              <input
                value={medForm.purpose}
                onChange={(event) => setMedForm({ ...medForm, purpose: event.target.value })}
                placeholder="What it is for, in plain words"
                className={field}
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={addMed}
                  className="min-h-[44px] rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
                >
                  Add medication
                </button>
                <button
                  type="button"
                  onClick={() => setAddingMed(false)}
                  className="min-h-[44px] rounded-xl border border-border px-4 text-sm font-semibold"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAddingMed(true)}
              className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold text-muted-foreground transition-colors hover:border-primary/40"
            >
              <Plus className="h-4 w-4" />
              Add a medication
            </button>
          )}
        </section>
      </main>
    </div>
  );
}