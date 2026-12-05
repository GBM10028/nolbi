import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, CalendarDays, Loader2 } from "lucide-react";
import AppNav from "@/components/AppNav";
import PinGate from "@/components/caregiver/PinGate";
import MonthGrid, { dayKey } from "@/components/calendar/MonthGrid";
import { base44 } from "@/api/base44Client";
import { useClientData } from "@/lib/useClientData";
import { useConnection } from "@/lib/useConnection";
import { readCache, writeCache } from "@/lib/offline";

export const Route = createFileRoute("/_authed/calendar")({
  head: () => ({ meta: [{ title: "Calendar — NOLBI" }] }),
  component: CalendarPage,
});

function CalendarPage() {
  const [unlocked, setUnlocked] = useState(false);
  const { client } = useClientData({ enabled: unlocked });
  const { offline } = useConnection();
  const [month, setMonth] = useState(() => new Date());
  const [selected, setSelected] = useState(() => dayKey(new Date()));
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!client?.id) return;
    let active = true;
    const cached = readCache(`appointments:${client.id}`);
    if (cached) {
      setAppointments(cached);
      setLoading(false);
    }
    if (offline) {
      setLoading(false);
      return;
    }
    base44.entities.Appointment.filter({ client_id: client.id }, { sort: "date", limit: 100 })
      .then((page) => {
        if (!active) return;
        const list = page.items || [];
        setAppointments(list);
        writeCache(`appointments:${client.id}`, list);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [client?.id, offline]);

  const byDate = useMemo(() => {
    const map = {};
    for (const appointment of appointments) {
      if (!appointment.date) continue;
      map[appointment.date] = [...(map[appointment.date] || []), appointment];
    }
    return map;
  }, [appointments]);

  const dayVisits = byDate[selected] || [];

  if (!unlocked) return <PinGate onUnlock={() => setUnlocked(true)} />;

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
              Calendar · {client?.preferred_name || client?.first_name || "Care"}
            </p>
            <p className="text-xs text-muted-foreground">Appointments in one place, no outside calendar needed.</p>
          </div>
        </div>
        <div className="mx-auto max-w-3xl px-3 pb-2">
          <AppNav />
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl space-y-3 px-4 py-5">
        <MonthGrid
          month={month}
          onShift={(step) => setMonth(new Date(month.getFullYear(), month.getMonth() + step, 1))}
          appointmentsByDate={byDate}
          selected={selected}
          onSelect={setSelected}
        />

        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <CalendarDays className="h-4 w-4 text-primary" />
            {new Date(`${selected}T12:00:00`).toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </h2>

          {loading && !appointments.length ? (
            <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading appointments…
            </p>
          ) : dayVisits.length ? (
            <ul className="mt-3 space-y-2">
              {dayVisits.map((appointment) => {
                const prep = appointment.prep || [];
                const ready = prep.filter((item) => item.done).length;
                return (
                  <li key={appointment.id} className="rounded-xl border border-border bg-background p-3.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-sm font-semibold">{appointment.title}</p>
                      {appointment.time ? (
                        <span className="shrink-0 text-xs font-semibold text-primary">{appointment.time}</span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {[appointment.provider, appointment.location].filter(Boolean).join(" · ") || "No provider noted"}
                    </p>
                    {prep.length ? (
                      <p className="mt-2 text-xs font-medium">
                        {ready} of {prep.length} ready
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">No appointment on this day.</p>
          )}

          <Link
            to="/caregiver"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl border border-border px-4 text-sm font-semibold text-muted-foreground"
          >
            Add or edit appointments
          </Link>
        </section>
      </main>
    </div>
  );
}