import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Loader2, Pill } from "lucide-react";
import AppNav from "@/components/AppNav";
import PinGate from "@/components/caregiver/PinGate";
import RapportCard from "@/components/caregiver/RapportCard";
import AskAboutClient from "@/components/caregiver/AskAboutClient";
import TodayTasks from "@/components/caregiver/TodayTasks";
import AppointmentReminders from "@/components/caregiver/AppointmentReminders";
import VisitNotes from "@/components/caregiver/VisitNotes";
import MedicationAccessCard from "@/components/caregiver/MedicationAccessCard";
import MedicationReminders from "@/components/caregiver/MedicationReminders";
import ChangeNotice from "@/components/updates/ChangeNotice";
import { useAuth } from "@/lib/AuthContext";
import { useClientData } from "@/lib/useClientData";
import { useMedicationAccess } from "@/lib/useMedicationAccess";
import { useOfflineSync } from "@/lib/useOfflineSync";

export const Route = createFileRoute("/_authed/caregiver")({
  head: () => ({ meta: [{ title: "Caregiver — NOLBI" }] }),
  component: CaregiverPage,
});

function CaregiverPage() {
  const [unlocked, setUnlocked] = useState(false);
  const { client, tasks, meds, notes, loading, reload } = useClientData({ enabled: unlocked });
  const { user } = useAuth();
  const { allowed: canProvideMeds } = useMedicationAccess();
  useOfflineSync();

  if (!unlocked) return <PinGate onUnlock={() => setUnlocked(true)} />;

  if (loading) {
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
            <p className="truncate text-sm font-semibold leading-tight">Caregiver · {client.preferred_name || client.first_name}</p>
            <p className="text-xs text-muted-foreground">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
          </div>
        </div>
        <div className="mx-auto max-w-3xl px-3 pb-2">
          <AppNav />
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-5">
        <ChangeNotice />
        <AskAboutClient clientId={client.id} clientName={client.preferred_name || client.first_name} />
        <TodayTasks tasks={tasks} reload={reload} reminderOnly={!canProvideMeds} />
        <AppointmentReminders clientId={client.id} />
        <RapportCard client={client} />

        <MedicationAccessCard />

        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <Pill className="h-4 w-4 text-primary" />
            Medications
          </h2>
          {!canProvideMeds ? (
            <MedicationReminders
              meds={meds}
              clientId={client.id}
              caregiverName={user?.full_name || user?.email || "Caregiver"}
            />
          ) : meds.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">No medications recorded yet.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {meds.map((med) => (
                <li key={med.id} className="rounded-xl border border-border bg-background p-3.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-sm font-semibold">
                      {med.name} {med.dose ? <span className="font-normal text-muted-foreground">· {med.dose}</span> : null}
                    </p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                        med.status === "approved" ? "bg-primary/12 text-primary" : "bg-secondary text-secondary-foreground"
                      }`}
                    >
                      {med.status}
                    </span>
                  </div>
                  {med.schedule ? <p className="mt-1 text-xs text-muted-foreground">{med.schedule}</p> : null}
                  {med.purpose ? <p className="mt-1 text-sm leading-relaxed">{med.purpose}</p> : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        <VisitNotes
          client={client}
          tasks={tasks}
          notes={notes}
          reload={reload}
          caregiverName={user?.full_name || user?.email || "Caregiver"}
        />

        <p className="pb-6 text-center text-xs text-muted-foreground">
          Draft output is reviewed by a clinician before it enters the care record.
        </p>
      </main>
    </div>
  );
}