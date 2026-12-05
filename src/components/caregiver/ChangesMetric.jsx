import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BellRing } from "lucide-react";
import { useCareUpdates } from "@/lib/useCareUpdates";
import { readCache, writeCache } from "@/lib/offline";

export default function ChangesMetric() {
  const { items, loading } = useCareUpdates();
  const cached = readCache("careUpdates");

  useEffect(() => {
    if (!loading) writeCache("careUpdates", { count: items.length, titles: items.slice(0, 2).map((i) => i.title) });
  }, [items, loading]);

  const count = loading && !items.length ? cached?.count || 0 : items.length;
  const titles = items.length ? items.slice(0, 2).map((item) => item.title) : cached?.titles || [];

  return (
    <Link
      to="/updates"
      className="block rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          <BellRing className="h-4 w-4 text-primary" />
          Changes since your last visit
        </p>
        <ArrowRight className="h-4 w-4 text-muted-foreground" />
      </div>

      <p className="mt-3 font-display text-4xl font-semibold leading-none">{count}</p>
      <p className="mt-1 text-sm text-muted-foreground">
        {count === 1 ? "update to review" : "updates to review"}
      </p>

      {titles.length ? (
        <ul className="mt-3 space-y-1">
          {titles.map((title) => (
            <li key={title} className="truncate text-sm text-foreground">
              · {title}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm font-medium text-primary">Nothing new since you last checked.</p>
      )}
    </Link>
  );
}