import { Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardList } from "lucide-react";
import { todayKey } from "@/lib/useClientData";

export default function TasksMetric({ tasks }) {
  const today = todayKey();
  const isDone = (task) => Boolean(task.done) && task.done_date === today;
  const done = tasks.filter(isDone).length;
  const total = tasks.length;
  const percent = total ? Math.round((done / total) * 100) : 0;
  const left = tasks.filter((task) => !isDone(task)).slice(0, 2);

  return (
    <Link
      to="/caregiver"
      className="block rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          <ClipboardList className="h-4 w-4 text-primary" />
          Today's tasks
        </p>
        <ArrowRight className="h-4 w-4 text-muted-foreground" />
      </div>

      <p className="mt-3 font-display text-4xl font-semibold leading-none">
        {done}
        <span className="text-xl font-normal text-muted-foreground"> of {total}</span>
      </p>
      <p className="mt-1 text-sm text-muted-foreground">done today</p>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${percent}%` }} />
      </div>

      {left.length ? (
        <ul className="mt-3 space-y-1">
          {left.map((task) => (
            <li key={task.id} className="truncate text-sm text-foreground">
              · {task.title}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm font-medium text-primary">
          {total ? "Everything on today's plan is done." : "No tasks on the plan yet."}
        </p>
      )}
    </Link>
  );
}