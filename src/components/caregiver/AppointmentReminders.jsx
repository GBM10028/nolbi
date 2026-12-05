import { useEffect, useState } from "react";
import { CalendarPlus, Loader2, Plus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { todayKey } from "@/lib/useClientData";
import { queueWrite, readCache, writeCache } from "@/lib/offline";
import { useConnection } from "@/lib/useConnection";
import AppointmentCard from "@/components/caregiver/AppointmentCard";

const KINDS = [
  { value: "medical", label: "Medical" },
  { value: "dental", label: "Dental" },
  { value: "lab", label: "Lab" },
  { value: "therapy", label: "Therapy" },
  { value: "other", label: "Other" },
];

const BASE_PREP = ["Insurance card", "Photo ID", "Medication list", "Transport confirmed"];

function defaultPrep(kind) {
  const items = [...BASE_PREP];
  if (kind === "lab") items.push("Fasting or prep instructions from the office");
  return items.map((label) => ({ label, done: false }));
}

const emptyForm = { title: "", provider: "", date: "", time: "", location: "", transport: "", kind: "medical", notes: "" };

export default function AppointmentReminders({ clientId }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const { offline } = useConnection();
  const cacheKey = `appointments:${clientId}`;

  const commit = (list) => {
    setAppointments(list);
    writeCache(cacheKey, list);
  };

  useEffect(() => {
    if (!clientId) return;
    let active = true;
    const cached = readCache(`appointments:${clientId}`);
    if (cached) {
      setAppointments(cached.filter((item) => item.date >= todayKey()));
      setLoading(false);
    }
    if (offline) {
      setLoading(false);
      return;
    }
    base44.entities.Appointment.filter({ client_id: clientId }, { sort: "date", limit: 20 })
      .then((page) => {
        if (!active) return;
        const upcoming = (page.items || []).filter((item) => item.date >= todayKey());
        setAppointments(upcoming);
        writeCache(`appointments:${clientId}`, upcoming);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [clientId, offline]);

  const create = async () => {
    if (!form.title.trim() || !form.date) return;
    setSaving(true);
    const payload = { ...form, client_id: clientId, prep: defaultPrep(form.kind) };
    const addToList = (appointment) =>
      commit([...appointments, appointment].sort((a, b) => (a.date < b.date ? -1 : 1)));

    if (offline) {
      const local = { ...payload, id: `local-${Date.now()}` };
      queueWrite({ clientKey: `appointment:new:${local.id}`, entity: "Appointment", method: "create", data: payload });
      addToList(local);
    } else {
      try {
        addToList(await base44.entities.Appointment.create(payload));
      } catch {
        const local = { ...payload, id: `local-${Date.now()}` };
        queueWrite({ clientKey: `appointment:new:${local.id}`, entity: "Appointment", method: "create", data: payload });
        addToList(local);
      }
    }

    setForm(emptyForm);
    setAdding(false);
    setSaving(false);
  };

  const replace = (updated) =>
    commit(appointments.map((item) => (item.id === updated.id ? updated : item)));

  const removeFromList = (id) => commit(appointments.filter((item) => item.id !== id));

  const field =
    "w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <CalendarPlus className="h-4 w-4 text-primary" />
            Appointments
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            What's coming up, and everything that has to be ready before they go.
          </p>
        </div>
        {!adding ? (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-border px-3.5 text-sm font-semibold text-muted-foreground transition-colors hover:border-primary/40"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        ) : null}
      </div>

      {adding ? (
        <div className="mt-3 space-y-2 rounded-xl border border-border bg-background p-3.5">
          <input
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            placeholder="What is the visit for? e.g. Cardiology follow-up"
            className={field}
          />
          <input
            value={form.provider}
            onChange={(event) => setForm({ ...form, provider: event.target.value })}
            placeholder="Doctor or clinic"
            className={field}
          />
          <div className="flex flex-wrap gap-2">
            <input
              type="date"
              value={form.date}
              onChange={(event) => setForm({ ...form, date: event.target.value })}
              className={`${field} flex-1`}
              aria-label="Appointment date"
            />
            <input
              value={form.time}
              onChange={(event) => setForm({ ...form, time: event.target.value })}
              placeholder="Time, e.g. 10:30 AM"
              className={`${field} flex-1`}
            />
          </div>
          <input
            value={form.location}
            onChange={(event) => setForm({ ...form, location: event.target.value })}
            placeholder="Where"
            className={field}
          />
          <input
            value={form.transport}
            onChange={(event) => setForm({ ...form, transport: event.target.value })}
            placeholder="How they are getting there"
            className={field}
          />
          <div className="flex flex-wrap gap-2">
            {KINDS.map((kind) => (
              <button
                key={kind.value}
                type="button"
                onClick={() => setForm({ ...form, kind: kind.value })}
                className={`min-h-[38px] rounded-lg border px-3 text-xs font-semibold ${
                  form.kind === kind.value ? "border-primary bg-primary/12 text-primary" : "border-border text-muted-foreground"
                }`}
              >
                {kind.label}
              </button>
            ))}
          </div>
          <textarea
            rows={2}
            value={form.notes}
            onChange={(event) => setForm({ ...form, notes: event.target.value })}
            placeholder="Anything else to remember, in plain words"
            className={field}
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={create}
              disabled={saving || !form.title.trim() || !form.date}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Save appointment
            </button>
            <button
              type="button"
              onClick={() => {
                setAdding(false);
                setForm(emptyForm);
              }}
              className="min-h-[44px] rounded-xl border border-border px-4 text-sm font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      {loading ? (
        <p className="mt-3 text-sm text-muted-foreground">Loading appointments…</p>
      ) : appointments.length === 0 ? (
        <p className="mt-3 rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
          No appointments booked. Add the next doctor visit so the prep list and ride are ready in time.
        </p>
      ) : (
        <div className="mt-3 space-y-2">
          {appointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              onSaved={replace}
              onRemoved={removeFromList}
            />
          ))}
        </div>
      )}
    </section>
  );
}