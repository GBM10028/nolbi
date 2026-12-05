import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { queueWrite } from "@/lib/offline";
import { useConnection } from "@/lib/useConnection";

const CATEGORIES = [
  { value: "broken", label: "Something broke" },
  { value: "confusing", label: "Hard to use" },
  { value: "missing", label: "Something is missing" },
  { value: "idea", label: "An idea" },
];

const SCREENS = [
  { value: "home", label: "Home" },
  { value: "talk", label: "Talk" },
  { value: "caregiver", label: "Caregiver" },
  { value: "plan", label: "Care plan" },
  { value: "calendar", label: "Calendar" },
  { value: "devices", label: "Devices" },
  { value: "profile", label: "Profile" },
];

const field =
  "w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

export default function FeedbackForm({ initialScreen }) {
  const { offline } = useConnection();
  const [category, setCategory] = useState("broken");
  const [screen, setScreen] = useState(
    SCREENS.some((item) => item.value === initialScreen) ? initialScreen : "home",
  );
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [queued, setQueued] = useState(false);

  const save = async () => {
    if (!message.trim()) return;
    setSending(true);
    const payload = { category, screen, message: message.trim().slice(0, 2000), status: "new" };
    if (offline) {
      queueWrite({ clientKey: `feedback:${Date.now()}`, entity: "Feedback", method: "create", data: payload });
      setQueued(true);
      setSent(true);
    } else {
      try {
        await base44.entities.Feedback.create(payload);
        setSent(true);
      } catch {
        queueWrite({ clientKey: `feedback:${Date.now()}`, entity: "Feedback", method: "create", data: payload });
        setQueued(true);
        setSent(true);
      }
    }
    setSending(false);
  };

  if (sent) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6 text-center">
        <CheckCircle2 className="mx-auto h-8 w-8 text-primary" />
        <h2 className="mt-3 font-display text-xl font-semibold">Thank you — that helps.</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {queued
            ? "Saved on this device. It will reach the pilot team as soon as the signal comes back."
            : "The pilot team reads every report before the next visit."}
        </p>
        <button
          type="button"
          onClick={() => {
            setSent(false);
            setQueued(false);
            setMessage("");
          }}
          className="mt-4 inline-flex min-h-[44px] items-center rounded-xl border border-border px-4 text-sm font-semibold text-muted-foreground"
        >
          Send another report
        </button>
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="text-base font-semibold">What happened?</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Anything that got in the way during a visit — big or small. You do not need to be polite.
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {CATEGORIES.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setCategory(item.value)}
            className={`min-h-[40px] rounded-lg border px-3 text-sm font-semibold transition-colors ${
              category === item.value
                ? "border-primary bg-primary/12 text-primary"
                : "border-border text-muted-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <label htmlFor="feedback-screen" className="mt-4 block text-sm font-semibold">
        Where were you?
      </label>
      <select
        id="feedback-screen"
        value={screen}
        onChange={(event) => setScreen(event.target.value)}
        className={`${field} mt-1`}
      >
        {SCREENS.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>

      <label htmlFor="feedback-message" className="mt-4 block text-sm font-semibold">
        In your own words
      </label>
      <textarea
        id="feedback-message"
        rows={5}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="I tapped the mic and nothing happened…"
        className={`${field} mt-1`}
      />

      <button
        type="button"
        onClick={save}
        disabled={sending || !message.trim()}
        className="mt-4 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
      >
        {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        Send to the pilot team
      </button>

      {offline ? (
        <p className="mt-2 text-xs text-muted-foreground">
          No signal right now — the report is kept on this device and sent when you reconnect.
        </p>
      ) : null}
    </section>
  );
}