import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { todayKey } from "@/lib/useClientData";
import { readCache, writeCache } from "@/lib/offline";
import { useConnection } from "@/lib/useConnection";

function daysUntil(date) {
  const target = new Date(`${date}T12:00:00`).getTime();
  const today = new Date(`${todayKey()}T12:00:00`).getTime();
  return Math.round((target - today) / 86400000);
}

function whenLabel(date) {
  const days = daysUntil(date);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `In ${days} days`;
}

export default function AppointmentMetric({ clientId }) {
  const { offline } = useConnection();
  const [items, setItems] = useState(() => (clientId ? readCache(`appointments:${clientId}`) || [] : []));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!clientId) {
      setLoading(false);
      return;
    }
    let active = true;
    const cached = readCache(`appointments:${clientId}`);
    if (cached) setItems(cached);
    if (offline) {
      setLoading(false);
      return;
    }
    base44.entities.Appointment.filter({ client_id: clientId }, { sort: "date", limit: 20 })
      .then((page) => {
        if (!active) return;
        const upcoming = (page.items || []).filter((item) => item.date >= todayKey());
        setItems(upcoming);
        writeCache(`appointments:${clientId}`, upcoming);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [clientId, offline]);

  const next = items[0];
  const prep = next?.prep || [];
  const ready = prep.filter((item) => item.done).length;

  return (
    <Link
      to="/caregiver"
      className="block rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          <CalendarDays className="h-4 w-4 text-primary" />
          Next appointment
        </p>
        <ArrowRight className="h-4 w-4 text-muted-foreground" />
      </div>

      {loading && !next ? (
        <p className="mt-3 text-sm text-muted-foreground">Loading…</p>
      ) : next ? (
        <>
          <p className="mt-3 font-display text-2xl font-semibold leading-tight">{next.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {whenLabel(next.date)}
            {next.time ? ` · ${next.time}` : ""}
            {next.provider ? ` · ${next.provider}` : ""}
          </p>
          <p className="mt-3 text-sm font-medium">
            {prep.length ? `${ready} of ${prep.length} ready` : "No prep list yet"}
          </p>
          {prep.length ? (
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${Math.round((ready / prep.length) * 100)}%` }}
              />
            </div>
          ) : null}
        </>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">No appointment booked right now.</p>
      )}
    </Link>
  );
}