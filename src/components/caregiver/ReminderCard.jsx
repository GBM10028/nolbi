import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BellRing, Check, Loader2 } from "lucide-react";
import { dismissReminder, listPendingReminders } from "@/lib/server-fns";
import { readCache, writeCache } from "@/lib/offline";

export default function ReminderCard({ clientId }) {
  const [items, setItems] = useState(() => readCache(`reminders:${clientId}`) || []);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const cached = readCache(`reminders:${clientId}`);
    if (cached) setItems(cached);
    listPendingReminders({ data: { client_id: clientId } })
      .then((list) => {
        if (!active) return;
        setItems(list);
        writeCache(`reminders:${clientId}`, list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [clientId]);

  const next = items[0];
  if (!next) return null;

  const dismiss = async () => {
    setSaving(true);
    const rest = items.slice(1);
    setItems(rest);
    writeCache(`reminders:${clientId}`, rest);
    try {
      await dismissReminder({ data: { id: next.id, client_id: clientId } });
    } catch {
      /* stays dismissed on this device until the next sync */
    }
    setSaving(false);
  };

  return (
    <section className="rounded-2xl border-2 border-primary/35 bg-primary/8 p-5">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-primary">
        <BellRing className="h-4 w-4" />
        Reminder
      </p>
      <p className="mt-2 font-display text-xl font-semibold leading-snug">{next.message}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          to="/caregiver"
          className="inline-flex min-h-[44px] items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
        >
          Open the prep list
        </Link>
        <button
          type="button"
          onClick={dismiss}
          disabled={saving}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border px-4 text-sm font-semibold text-muted-foreground disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
          Got it
        </button>
      </div>
    </section>
  );
}