import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, Loader2, Volume2, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { translateTurn } from "@/lib/server-fns";
import { todayKey } from "@/lib/useClientData";
import { readCache, writeCache } from "@/lib/offline";
import { useConnection } from "@/lib/useConnection";
import { usePreferences } from "@/lib/preferences";
import { useSpeaker } from "@/lib/speech";
import { useConsent } from "@/lib/useConsent";
import { bcp47, languageNative } from "@/lib/languages";

function englishSummary(appointment) {
  const day = new Date(`${appointment.date}T12:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const bring = (appointment.prep || []).filter((item) => !item.done).map((item) => item.label);

  return [
    `Next appointment: ${appointment.title}.`,
    `${day}${appointment.time ? ` at ${appointment.time}` : ""}.`,
    [appointment.provider, appointment.location].filter(Boolean).join(", "),
    appointment.transport ? `${appointment.transport}.` : "",
    bring.length ? `Still to bring: ${bring.join(", ")}.` : "Everything is packed and ready.",
    appointment.notes || "",
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * The client's own reminder: what is coming up and what still needs to be ready,
 * in their language and read aloud in one tap.
 */
export default function NextAppointment() {
  const { prefs } = usePreferences();
  const { speak } = useSpeaker({ rate: prefs.speechRate });
  const { has: hasConsent } = useConsent();
  const translate = useServerFn(translateTurn);
  const [appointment, setAppointment] = useState(null);
  const [summary, setSummary] = useState("");
  const [spokenText, setSpokenText] = useState("");
  const [translating, setTranslating] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { offline } = useConnection();

  useEffect(() => {
    const cached = readCache("nextAppointment");
    if (cached?.summary) {
      setAppointment(cached.appointment);
      setSummary(cached.summary);
    }
    if (offline) return;

    let active = true;
    (async () => {
      const clients = await base44.entities.Client.list({ sort: "-created_date", limit: 1 });
      const client = clients.items?.[0];
      if (!client || !active) return;
      const page = await base44.entities.Appointment.filter(
        { client_id: client.id },
        { sort: "date", limit: 10 },
      );
      const next = (page.items || []).find((item) => item.date >= todayKey());
      if (!active) return;
      if (!next) {
        setAppointment(null);
        setSummary("");
        writeCache("nextAppointment", null);
        return;
      }
      const text = englishSummary(next);
      setAppointment(next);
      setSummary(text);
      writeCache("nextAppointment", { appointment: next, summary: text });
    })().catch(() => {});
    return () => {
      active = false;
    };
  }, [offline]);

  useEffect(() => {
    if (!summary || prefs.clientLang === "en" || offline) {
      setSpokenText(summary);
      return;
    }
    const cacheName = `nextAppointment:${prefs.clientLang}`;
    const cached = readCache(cacheName);
    if (cached?.summary === summary && cached.text) {
      setSpokenText(cached.text);
      return;
    }
    let active = true;
    setTranslating(true);
    translate({ data: { text: summary, from: "en", to: prefs.clientLang } })
      .then((result) => {
        if (!active) return;
        const text = result?.translation || summary;
        setSpokenText(text);
        writeCache(cacheName, { summary, text });
      })
      .catch(() => {
        if (active) setSpokenText(summary);
      })
      .finally(() => {
        if (active) setTranslating(false);
      });
    return () => {
      active = false;
    };
  }, [summary, prefs.clientLang, offline]);

  if (hidden || !appointment) return null;

  const clientText = spokenText || summary;
  const showBoth = prefs.clientLang !== "en" && clientText !== summary;
  const canSpeak = hasConsent("audio");

  return (
    <section className="rounded-2xl border border-primary/30 bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-primary">
          <CalendarDays className="h-4 w-4" />
          Next appointment
        </p>
        <button
          type="button"
          onClick={() => setHidden(true)}
          className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary"
          aria-label="Hide the appointment reminder"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {translating ? (
        <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Getting it ready in {languageNative(prefs.clientLang)}…
        </p>
      ) : null}

      <p className="mt-2 text-xl font-semibold leading-snug">{clientText}</p>
      {showBoth ? <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{summary}</p> : null}
      {offline ? (
        <p className="mt-2 text-xs text-muted-foreground">Saved on this device — it still works without a signal.</p>
      ) : null}

      {canSpeak ? (
        <button
          type="button"
          onClick={() => speak(clientText, bcp47(prefs.clientLang))}
          className="mt-3 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
        >
          <Volume2 className="h-4 w-4" />
          Read it to me in {languageNative(prefs.clientLang)}
        </button>
      ) : null}
    </section>
  );
}