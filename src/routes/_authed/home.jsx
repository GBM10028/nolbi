import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Loader2 } from "lucide-react";
import AppNav from "@/components/AppNav";
import PinGate from "@/components/caregiver/PinGate";
import TasksMetric from "@/components/caregiver/TasksMetric";
import AppointmentMetric from "@/components/caregiver/AppointmentMetric";
import ChangesMetric from "@/components/caregiver/ChangesMetric";
import ReminderCard from "@/components/caregiver/ReminderCard";
import FeedbackPrompt from "@/components/feedback/FeedbackPrompt";
import { useClientData } from "@/lib/useClientData";
import { useOfflineSync } from "@/lib/useOfflineSync";

export const Route = createFileRoute("/_authed/home")({
  head: () => ({ meta: [{ title: "Home — NOLBI" }] }),
  component: HomePage,
});

function HomePage() {
  const [unlocked, setUnlocked] = useState(false);
  const { client, tasks, loading } = useClientData({ enabled: unlocked });
  useOfflineSync();

  if (!unlocked) return <PinGate onUnlock={() => setUnlocked(true)} />;

  if (loading && !client) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!client) {
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center">
        <h1 className="font-display text-2xl font-semibold">No client profile yet</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Set up the client's profile first — language, hearing and what they enjoy.
        </p>
        <Link
          to="/profile"
          className="mt-6 inline-flex min-h-[48px] items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
        >
          Open the profile
        </Link>
      </div>
    );
  }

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
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold leading-tight">
              Home · {client.preferred_name || client.first_name}
            </p>
            <p className="text-xs text-muted-foreground">
              {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            </p>
          </div>
        </div>
        <div className="mx-auto max-w-3xl px-3 pb-2">
          <AppNav />
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl space-y-3 px-4 py-5">
        <ReminderCard clientId={client.id} />
        <TasksMetric tasks={tasks} />
        <AppointmentMetric clientId={client.id} />
        <ChangesMetric />
        <FeedbackPrompt />
      </main>
    </div>
  );
}