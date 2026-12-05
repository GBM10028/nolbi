import { Check } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { todayKey } from "@/lib/useClientData";

const CATEGORY_LABEL = { adl: "ADL", iadl: "IADL", health: "Health", safety: "Safety", social: "Social" };
const MEDICATION = /\b(medication|medications|meds|pill|pills|dose|doses|prescription)\b/i;
const REMINDER_LINE = "Remind the client to take their medication. Do not hand out or adjust doses.";

export function isMedicationTask(task) {
  return MEDICATION.test(`${task?.title || ""} ${task?.instructions || ""}`);
}

export default function TodayTasks({ tasks, reload, reminderOnly = false }) {
  const today = todayKey();
  const isDone = (task) => Boolean(task.done) && task.done_date === today;

  const reminderCount = reminderOnly ? tasks.filter(isMedicationTask).length : 0;

  const toggle = async (task) => {
    const done = !isDone(task);
    await base44.entities.CareTask.update(task.id, { done, done_date: done ? today : "" });
    await reload();
  };

  const sorted = [...tasks].sort((a, b) => Number(isDone(a)) - Number(isDone(b)));

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-base font-semibold">Today's care plan</h2>
        <span className="text-xs font-medium text-muted-foreground">
          {tasks.filter(isDone).length} of {tasks.length} done
        </span>
      </div>

      {reminderCount > 0 ? (
        <p className="mt-3 rounded-xl bg-secondary px-3 py-2 text-xs leading-relaxed text-muted-foreground">
          {reminderCount === 1
            ? "1 medication task is a reminder only — you don't hand out medication."
            : `${reminderCount} medication tasks are reminders only — you don't hand out medication.`}
        </p>
      ) : null}

      {sorted.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          No tasks yet. Add them in the care plan, or draft a plan with AI.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {sorted.map((task) => {
            const done = isDone(task);
            const reminder = reminderOnly && isMedicationTask(task);
            return (
              <li key={task.id}>
                <button
                  type="button"
                  onClick={() => toggle(task)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                    done ? "border-border bg-secondary/50" : "border-border bg-background hover:border-primary/40"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                      done ? "border-primary bg-primary text-primary-foreground" : "border-input"
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" /> : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-sm font-semibold ${done ? "text-muted-foreground line-through" : ""}`}>
                      {task.title}
                    </span>
                    {reminder ? (
                      <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{REMINDER_LINE}</span>
                    ) : task.instructions ? (
                      <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{task.instructions}</span>
                    ) : null}
                    <span className="mt-1.5 flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-secondary-foreground">
                        {CATEGORY_LABEL[task.category] || task.category}
                      </span>
                      <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium capitalize text-muted-foreground">
                        {task.time_of_day}
                      </span>
                      <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] text-muted-foreground">
                        {task.assigned_to === "client" ? "Client does" : "Caregiver does"}
                      </span>
                      {reminder ? (
                        <span className="rounded-full bg-primary/12 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-primary">
                          Reminder only
                        </span>
                      ) : null}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}