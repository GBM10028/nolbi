import { useState } from "react";
import { CalendarDays, Check, Clock, MapPin, Plus, Trash2, Car } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { todayKey } from "@/lib/useClientData";
import { queueWrite } from "@/lib/offline";
import { useConnection } from "@/lib/useConnection";

const KIND_LABEL = { medical: "Medical", dental: "Dental", lab: "Lab", therapy: "Therapy", other: "Other" };

export function daysUntil(date) {
  if (!date) return null;
  const target = new Date(`${date}T12:00:00`).getTime();
  const today = new Date(`${todayKey()}T12:00:00`).getTime();
  return Math.round((target - today) / 86400000);
}

function whenLabel(date) {
  const days = daysUntil(date);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days > 1) return `In ${days} days`;
  return `${Math.abs(days)} days ago`;
}

function longDate(date) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default function AppointmentCard({ appointment, onSaved, onRemoved }) {
  const [newItem, setNewItem] = useState("");
  const [queued, setQueued] = useState(false);
  const { offline } = useConnection();
  const prep = appointment.prep || [];
  const ready = prep.filter((item) => item.done).length;
  const days = daysUntil(appointment.date);
  const soon = days !== null && days >= 0 && days <= 1;

  const holdLocally = (patch) => {
    onSaved({ ...appointment, ...patch });
    queueWrite({
      clientKey: `appointment:${appointment.id}`,
      entity: "Appointment",
      method: "update",
      recordId: appointment.id,
      data: patch,
    });
    setQueued(true);
  };

  const save = async (patch) => {
    if (offline) {
      holdLocally(patch);
      return;
    }
    try {
      const saved = await base44.entities.Appointment.update(appointment.id, patch);
      onSaved(saved);
      setQueued(false);
    } catch {
      holdLocally(patch);
    }
  };

  const toggleItem = (index) => {
    const next = prep.map((item, position) =>
      position === index ? { ...item, done: !item.done } : item,
    );
    return save({ prep: next });
  };

  const addItem = async () => {
    const label = newItem.trim();
    if (!label) return;
    setNewItem("");
    await save({ prep: [...prep, { label, done: false }] });
  };

  const remove = async () => {
    onRemoved(appointment.id);
    if (offline) {
      queueWrite({
        clientKey: `appointment:${appointment.id}:delete`,
        entity: "Appointment",
        method: "delete",
        recordId: appointment.id,
      });
      return;
    }
    try {
      await base44.entities.Appointment.delete(appointment.id);
    } catch {
      queueWrite({
        clientKey: `appointment:${appointment.id}:delete`,
        entity: "Appointment",
        method: "delete",
        recordId: appointment.id,
      });
    }
  };

  return (
    <article
      className={`rounded-xl border bg-background p-3.5 ${soon ? "border-primary/50 ring-1 ring-primary/20" : "border-border"}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-primary/12 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-primary">
              {whenLabel(appointment.date)}
            </span>
            <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              {KIND_LABEL[appointment.kind] || "Medical"}
            </span>
          </div>
          <p className="mt-1.5 text-sm font-semibold">{appointment.title}</p>
          {appointment.provider ? <p className="text-xs text-muted-foreground">{appointment.provider}</p> : null}
        </div>
        <button
          type="button"
          onClick={remove}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-destructive/40 hover:text-destructive"
          aria-label={`Remove appointment ${appointment.title}`}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <CalendarDays className="h-3.5 w-3.5" />
          {longDate(appointment.date)}
        </span>
        {appointment.time ? (
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {appointment.time}
          </span>
        ) : null}
        {appointment.location ? (
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {appointment.location}
          </span>
        ) : null}
        {appointment.transport ? (
          <span className="inline-flex items-center gap-1">
            <Car className="h-3.5 w-3.5" />
            {appointment.transport}
          </span>
        ) : null}
      </div>

      <div className="mt-3 rounded-lg border border-border bg-card p-3">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Ready to go</p>
          <span className="text-xs font-medium text-muted-foreground">
            {ready} of {prep.length} ready
          </span>
        </div>

        {prep.length === 0 ? (
          <p className="mt-2 text-xs text-muted-foreground">Nothing to pack yet — add what they need to bring.</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {prep.map((item, index) => (
              <li key={`${item.label}-${index}`}>
                <button
                  type="button"
                  onClick={() => toggleItem(index)}
                  className="flex w-full items-start gap-2 text-left"
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                      item.done ? "border-primary bg-primary text-primary-foreground" : "border-input"
                    }`}
                  >
                    {item.done ? <Check className="h-3 w-3" /> : null}
                  </span>
                  <span
                    className={`text-sm leading-snug ${item.done ? "text-muted-foreground line-through" : ""}`}
                  >
                    {item.label}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-2 flex gap-2">
          <input
            value={newItem}
            onChange={(event) => setNewItem(event.target.value)}
            placeholder="Add something to bring"
            className="min-h-[36px] flex-1 rounded-lg border border-input bg-background px-2.5 text-xs outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            type="button"
            onClick={addItem}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-border px-2.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/40"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>

      {appointment.notes ? <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{appointment.notes}</p> : null}
      {queued ? (
        <p className="mt-2 text-xs font-medium text-primary">
          Saved on this device — it will sync as soon as the signal comes back.
        </p>
      ) : null}
    </article>
  );
}