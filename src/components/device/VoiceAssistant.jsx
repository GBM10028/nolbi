import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Mic, Sparkles, Square, Volume2 } from "lucide-react";
import { askAboutClient } from "@/lib/server-fns";
import { loadCurrentClient } from "@/lib/currentClient";
import { useConsent } from "@/lib/useConsent";
import { usePreferences } from "@/lib/preferences";
import { useListener, useSpeaker } from "@/lib/speech";
import { bcp47 } from "@/lib/languages";

export default function VoiceAssistant() {
  const [client, setClient] = useState(null);
  const { prefs } = usePreferences();
  const { has, loading } = useConsent();
  const audioAllowed = has("audio");
  const ask = useServerFn(askAboutClient);
  const { speak } = useSpeaker({ rate: prefs.speechRate });
  const [exchange, setExchange] = useState(null);
  const [pending, setPending] = useState(false);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    let active = true;
    loadCurrentClient()
      .then((record) => {
        if (active) setClient(record);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const answer = async (question) => {
    if (!client || !question.trim() || pending) return;
    setDraft("");
    setPending(true);
    try {
      const result = await ask({
        data: { client_id: client.id, question, language: prefs.clientLang, audience: "client" },
      });
      setExchange({ question, ...result });
      speak(result.answer, bcp47(prefs.clientLang));
    } catch {
      setExchange({ question, answer: "I couldn't check that just now. Ask me again in a moment." });
    } finally {
      setPending(false);
    }
  };

  const { supported, listening, start, stop } = useListener({
    lang: bcp47(prefs.clientLang),
    onFinal: (text) => {
      stop();
      answer(text);
    },
  });

  if (!client) return null;

  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Sparkles className="h-4 w-4 text-primary" />
          Ask me a question
        </h2>
        <button
          type="button"
          onClick={() => start()}
          disabled={!audioAllowed || listening || pending}
          className={`flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow transition-transform active:scale-95 disabled:opacity-50 ${
            listening ? "animate-live" : ""
          }`}
          aria-label={listening ? "Stop asking" : "Ask a question"}
        >
          {listening ? <Square className="h-5 w-5" /> : <Mic className="h-6 w-6" />}
        </button>
      </div>

      {exchange ? (
        <div className="mt-3 rounded-xl border border-border bg-background p-3.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{exchange.question}</p>
          <p className="mt-1.5 text-xl leading-snug">{exchange.answer}</p>
          <button
            type="button"
            onClick={() => speak(exchange.answer, bcp47(prefs.clientLang))}
            className="mt-2.5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
          >
            <Volume2 className="h-4 w-4" />
            Say it again
          </button>
        </div>
      ) : (
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Tap the microphone and ask about your day, your medicines or your next appointment.
        </p>
      )}

      {pending ? (
        <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Looking it up…
        </p>
      ) : null}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          answer(draft);
        }}
        className="mt-3 flex items-center gap-2"
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Or type your question"
          aria-label="Type your question"
          className="min-h-[44px] flex-1 rounded-xl border border-input bg-background px-3.5 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          type="submit"
          disabled={!draft.trim() || pending}
          className="min-h-[44px] rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-40"
        >
          Ask
        </button>
      </form>

      {!loading && !audioAllowed ? (
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Audio consent not recorded yet — typing works.{" "}
          <Link to="/consent" className="font-semibold text-primary underline">
            Record consent
          </Link>
        </p>
      ) : null}
      {!supported ? (
        <p className="mt-2 text-xs text-muted-foreground">Voice isn't available in this browser — type instead.</p>
      ) : null}
    </section>
  );
}