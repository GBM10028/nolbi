import { TrendingUp } from "lucide-react";
import { summariseProgress } from "@/lib/progress";

export default function ProgressPanel({ tasks }) {
  const progress = summariseProgress(tasks);

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <TrendingUp className="h-4 w-4 text-primary" />
            Progress
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Function, clinical and psychosocial tasks, each tracked on its own.
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
          {progress.doneToday} today
        </span>
      </div>

      <div className="mt-4 space-y-3.5">
        {progress.domains.map((domain) => (
          <div key={domain.key}>
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-sm font-semibold">{domain.label}</p>
              <p className="text-xs text-muted-foreground">
                {domain.total ? `${domain.done} of ${domain.total}` : "no tasks yet"}
                {domain.recent ? ` · ${domain.recent} in ${progress.days} days` : ""}
              </p>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div className="h-full rounded-full bg-primary" style={{ width: `${domain.rate}%` }} />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{domain.hint}</p>
          </div>
        ))}
      </div>
    </section>
  );
}