import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Send, Sparkles } from "lucide-react";
import AskAnswer from "@/components/caregiver/AskAnswer";
import { askAboutClient } from "@/lib/server-fns";
import { usePreferences } from "@/lib/preferences";

const SUGGESTIONS = [
  "What do I need before the next appointment?",
  "Which medications are due midday?",
  "What changed since the last visit?",
];

export default function AskAboutClient({ clientId, clientName }) {
  const ask = useServerFn(askAboutClient);
  const { prefs } = usePreferences();
  const [thread, setThread] = useState([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);

  const send = async (question) => {
    const text = question.trim();
    if (!text || pending) return;
    setDraft("");
    setThread((current) => [...current, { id: `q-${current.length}`, question: text }]);
    setPending(true);
    try {
      const result = await ask({
        data: { client_id: clientId, question: text, language: prefs.caregiverLang, audience: "caregiver" },
      });
      setThread((current) => [...current, { id: `a-${current.length}`, ...result }]);
    } catch {
      setThread((current) => [
        ...current,
        { id: `e-${current.length}`, answer: "Couldn't reach the assistant just now. Try again in a moment." },
      ]);
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="flex items-center gap-2 text-base font-semibold">
        <Sparkles className="h-4 w-4 text-primary" />
        Ask about {clientName}
      </h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Answers come only from {clientName}'s own plan, appointments and notes.
      </p>

      {thread.length === 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => send(suggestion)}
              className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {suggestion}
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-4 space-y-2.5">
          {thread.map((item) => (
            <AskAnswer key={item.id} item={item} />
          ))}
          {pending ? (
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Checking {clientName}'s record…
            </p>
          ) : null}
        </div>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          send(draft);
        }}
        className="mt-4 flex items-center gap-2"
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask a question"
          aria-label={`Ask a question about ${clientName}`}
          className="min-h-[44px] flex-1 rounded-xl border border-input bg-background px-3.5 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          type="submit"
          disabled={!draft.trim() || pending}
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-opacity disabled:opacity-40"
          aria-label="Send question"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </section>
  );
}