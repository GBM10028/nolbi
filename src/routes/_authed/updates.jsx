import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Bell, Check, ClipboardList, HeartPulse, Loader2, UserRound } from "lucide-react";
import AppNav from "@/components/AppNav";
import { useCareUpdates } from "@/lib/useCareUpdates";

export const Route = createFileRoute("/_authed/updates")({
  head: () => ({ meta: [{ title: "Care updates — NOLBI" }] }),
  component: UpdatesPage,
});

const KIND = {
  condition: { label: "Change of condition", icon: HeartPulse, tone: "bg-destructive/10 text-destructive" },
  plan: { label: "Care plan", icon: ClipboardList, tone: "bg-primary/10 text-primary" },
  function: { label: "Level of function", icon: UserRound, tone: "bg-accent text-accent-foreground" },
};

function timeAgo(iso) {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return "";
  const minutes = Math.round((Date.now() - then) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "yesterday" : `${days} days ago`;
}

function UpdatesPage() {
  const { items, seenAt, loading, markSeen } = useCareUpdates();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-2.5">
          <Link
            to="/caregiver"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary"
            aria-label="Back to the caregiver screen"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold leading-tight">Care updates</p>
            <p className="text-xs text-muted-foreground">
              {seenAt
                ? `Since your last check-in on ${new Date(seenAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    timeZone: "America/Los_Angeles",
                  })}`
                : "New changes for this client"}
            </p>
          </div>
        </div>
        <div className="mx-auto max-w-3xl px-3 pb-2">
          <AppNav />
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-5">
        {loading ? (
          <div className="flex justify-center py-16 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <section className="rounded-2xl border border-border bg-card p-8 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-muted-foreground">
              <Bell className="h-5 w-5" />
            </span>
            <h1 className="mt-4 font-display text-xl font-semibold">Nothing new</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              No change of condition, care plan or level of function has been recorded since your last check-in.
            </p>
          </section>
        ) : (
          <>
            <ul className="space-y-3">
              {items.map((item) => {
                const kind = KIND[item.kind] || KIND.plan;
                const Icon = kind.icon;
                return (
                  <li key={item.id} className="rounded-2xl border border-border bg-card p-4">
                    <div className="flex items-start gap-3">
                      <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${kind.tone}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <p className="text-sm font-semibold">{item.title}</p>
                          <span className="text-xs text-muted-foreground">{timeAgo(item.at)}</span>
                        </div>
                        {item.detail ? (
                          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
                        ) : null}
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-secondary-foreground">
                            {kind.label}
                          </span>
                          <Link to={item.to} className="text-xs font-semibold text-primary underline-offset-2 hover:underline">
                            Open
                          </Link>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <button
              type="button"
              onClick={() => markSeen()}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              <Check className="h-4 w-4" />
              Mark all as seen
            </button>
          </>
        )}
      </main>
    </div>
  );
}