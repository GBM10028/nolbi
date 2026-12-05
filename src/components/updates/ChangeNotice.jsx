import { Link } from "@tanstack/react-router";
import { BellRing } from "lucide-react";
import { useCareUpdates } from "@/lib/useCareUpdates";

export default function ChangeNotice() {
  const { items, loading, markSeen } = useCareUpdates();
  if (loading || items.length === 0) return null;

  const count = items.length;

  return (
    <section className="rounded-2xl border border-primary/30 bg-primary/8 p-4">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
          <BellRing className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">
            {count === 1 ? "1 change since your last check-in" : `${count} changes since your last check-in`}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {items[0].title}
            {count > 1 ? ` and ${count - 1} more` : ""}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              to="/updates"
              className="inline-flex min-h-[40px] items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
            >
              See what changed
            </Link>
            <button
              type="button"
              onClick={() => markSeen()}
              className="inline-flex min-h-[40px] items-center rounded-xl border border-border px-4 text-sm font-semibold text-muted-foreground"
            >
              Mark as seen
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}