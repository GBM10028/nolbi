import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Loader2, Lock, Mic, Monitor, RotateCcw, Square, Type, X } from "lucide-react";
import ConnectionNotice from "@/components/device/ConnectionNotice";
import DeviceSettings from "@/components/device/DeviceSettings";
import NextAppointment from "@/components/device/NextAppointment";
import QuickPhrases from "@/components/device/QuickPhrases";
import TurnCard from "@/components/device/TurnCard";
import TvDisplay from "@/components/device/TvDisplay";
import VoiceAssistant from "@/components/device/VoiceAssistant";
import { base44 } from "@/api/base44Client";
import { translateTurn } from "@/lib/server-fns";
import { useConsent } from "@/lib/useConsent";
import { useConnection } from "@/lib/useConnection";
import { useOfflineSync } from "@/lib/useOfflineSync";
import { readSavedTranslation, saveTranslation } from "@/lib/phraseCache";
import { usePreferences } from "@/lib/preferences";
import { useListener, useSpeaker } from "@/lib/speech";
import { bcp47, languageNative } from "@/lib/languages";

export const Route = createFileRoute("/_authed/device")({
  validateSearch: (search) => (search.tv === true || search.tv === "1" || search.tv === "true" ? { tv: true } : {}),
  head: () => ({ meta: [{ title: "Conversation — NOLBI" }] }),
  component: DeviceScreen,
});

let turnId = 0;

function DeviceScreen() {
  const { prefs } = usePreferences();
  const search = Route.useSearch();
  const [tvOpen, setTvOpen] = useState(Boolean(search.tv));
  const [turns, setTurns] = useState([]);
  const [interim, setInterim] = useState("");
  const [speaker, setSpeaker] = useState("caregiver");
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [clientName, setClientName] = useState("");

  useEffect(() => {
    base44.entities.Client.list({ sort: "-created_date", limit: 1 })
      .then((page) => {
        const client = page.items?.[0];
        setClientName(client ? client.preferred_name || client.first_name || "" : "");
      })
      .catch(() => {});
  }, []);

  const translate = useServerFn(translateTurn);
  const { speak } = useSpeaker({ rate: prefs.speechRate });
  const { offline, weak } = useConnection();
  useOfflineSync();
  const { has: hasConsent, loading: consentLoading } = useConsent();
  const audioAllowed = hasConsent("audio");

  const sourceLang = speaker === "client" ? prefs.clientLang : prefs.caregiverLang;
  const targetLang = speaker === "client" ? prefs.caregiverLang : prefs.clientLang;

  const deliver = async (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const id = (turnId += 1);
    setTurns((current) => [
      ...current,
      { id, speaker, original: trimmed, translated: trimmed, lang: bcp47(targetLang) },
    ]);
    setNotice("");

    if (sourceLang === targetLang) {
      if (prefs.autoSpeak) speak(trimmed, bcp47(targetLang));
      return;
    }

    const show = (translation, note) => {
      setTurns((current) =>
        current.map((turn) => (turn.id === id ? { ...turn, translated: translation, lang: bcp47(targetLang) } : turn)),
      );
      setNotice(note);
      if (prefs.autoSpeak) speak(translation, bcp47(targetLang));
    };

    const saved = readSavedTranslation(trimmed, sourceLang, targetLang);

    if (offline) {
      if (saved) {
        show(saved, "No connection — this line came from a translation saved on the device.");
      } else {
        setNotice("No connection — your words are shown as typed. Saved phrases still work.");
        if (prefs.autoSpeak) speak(trimmed, bcp47(sourceLang));
      }
      return;
    }

    setPending(true);
    try {
      const result = await translate({ data: { text: trimmed, from: sourceLang, to: targetLang } });
      const translation = result?.translation || trimmed;
      show(translation, "");
      saveTranslation(trimmed, sourceLang, targetLang, translation);
    } catch {
      if (saved) {
        show(saved, "Weak signal — this line came from a translation saved on the device.");
      } else {
        setNotice("Couldn't reach the translator — showing the original words.");
        if (prefs.autoSpeak) speak(trimmed, bcp47(sourceLang));
      }
    } finally {
      setPending(false);
    }
  };

  const { supported, listening, error, start, stop } = useListener({
    lang: bcp47(sourceLang),
    onInterim: setInterim,
    onFinal: (text) => {
      setInterim("");
      deliver(text);
    },
  });

  const handleMic = () => {
    if (!audioAllowed) return;
    if (listening) {
      stop();
      setInterim("");
    } else {
      setTyping(false);
      start();
    }
  };

  const submitDraft = () => {
    deliver(draft);
    setDraft("");
    setTyping(false);
  };

  const latest = turns[turns.length - 1];
  const readMode = prefs.outputMode !== "listen";
  const listenMode = prefs.outputMode !== "read";

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-background/90 px-4 py-2.5 backdrop-blur">
        <div className="flex items-center gap-3">
          <Link
            to="/home"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary"
            aria-label="Back to home"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <p className="text-sm font-semibold leading-tight">{clientName || "Client"}</p>
            <p className="text-xs text-muted-foreground">
              {languageNative(prefs.clientLang)} · {languageNative(prefs.caregiverLang)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTvOpen(true)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            aria-label="Show the words on the TV"
          >
            <Monitor className="h-5 w-5" />
          </button>
          <Link
            to="/caregiver"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            aria-label="Caregiver screen"
          >
            <Lock className="h-5 w-5" />
          </Link>
          <DeviceSettings />
        </div>
      </header>

      <ConnectionNotice offline={offline} weak={weak} />

      <main className="mx-auto w-full max-w-2xl flex-1 space-y-3 px-4 py-5 pb-44">
        <NextAppointment />

        <VoiceAssistant />

        {turns.length === 0 && !interim ? (
          <div className="mt-14 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <Mic className="h-7 w-7" />
            </span>
            <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight">Tap once and talk</h1>
            <p className="mx-auto mt-3 max-w-sm text-base leading-relaxed text-muted-foreground">
              Every word shows up here in large text and is spoken aloud in {languageNative(prefs.clientLang)}.
            </p>
          </div>
        ) : null}

        {turns.map((turn) => (
          <TurnCard
            key={turn.id}
            turn={turn}
            latest={turn.id === latest?.id}
            readMode={readMode}
            listenMode={listenMode}
            onSpeak={(item) => speak(item.translated || item.original, item.lang)}
          />
        ))}

        {pending ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Translating…
          </p>
        ) : null}

        {interim ? (
          <article className="rounded-2xl border border-dashed border-primary/40 bg-card/60 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-primary">Listening…</p>
            <p className="mt-2 text-xl leading-snug text-muted-foreground">{interim}</p>
          </article>
        ) : null}

        {notice ? <p className="text-sm text-muted-foreground">{notice}</p> : null}

        {error ? (
          <div className="flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
            <X className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
            <p className="text-sm text-destructive">{error}</p>
          </div>
        ) : null}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur">
        <div className="mx-auto w-full max-w-2xl px-4 py-3">
          {!consentLoading && !audioAllowed ? (
            <div className="mb-3 rounded-xl border border-border bg-secondary/60 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
              Audio consent not recorded yet — typing and saved phrases still work.{" "}
              <Link to="/consent" className="font-semibold text-primary underline">
                Record consent
              </Link>
            </div>
          ) : null}

          <div className="mb-3 flex gap-2">
            {[
              { value: "caregiver", label: "Caregiver speaking" },
              { value: "client", label: "Client speaking" },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setSpeaker(option.value)}
                className={`min-h-[40px] flex-1 rounded-full border px-3 text-sm font-semibold transition-colors ${
                  speaker === option.value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {typing ? (
            <div className="flex items-center gap-2">
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") submitDraft();
                }}
                placeholder={`Type in ${languageNative(sourceLang)}`}
                className="min-h-[52px] flex-1 rounded-xl border border-input bg-background px-4 text-base outline-none focus:ring-2 focus:ring-ring"
              />
              <button
                type="button"
                onClick={submitDraft}
                className="min-h-[52px] rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
              >
                Send
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTyping(true)}
                  className="flex h-14 w-14 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary"
                  aria-label="Type instead"
                >
                  <Type className="h-5 w-5" />
                </button>
                <QuickPhrases onPick={deliver} />
              </div>

              <button
                type="button"
                onClick={handleMic}
                disabled={!audioAllowed}
                className={`flex h-[88px] w-[88px] items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform active:scale-95 disabled:opacity-50 ${
                  listening ? "animate-live" : ""
                }`}
                aria-label={listening ? "Stop listening" : "Start talking"}
              >
                {listening ? <Square className="h-8 w-8" /> : <Mic className="h-9 w-9" />}
              </button>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => latest && speak(latest.translated || latest.original, latest.lang)}
                  className="flex h-14 w-14 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary"
                  aria-label="Say it again"
                >
                  <RotateCcw className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}

          {!supported ? (
            <p className="mt-2 text-center text-xs text-muted-foreground">
              Voice input isn't available in this browser — tap the type button instead.
            </p>
          ) : null}
        </div>
      </div>

      {tvOpen ? (
        <TvDisplay
          turn={latest}
          onClose={() => setTvOpen(false)}
          onSpeak={(turn) => speak(turn.translated || turn.original, turn.lang)}
        />
      ) : null}
    </div>
  );
}