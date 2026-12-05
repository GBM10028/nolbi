import { Volume2 } from "lucide-react";

export default function TurnCard({ turn, latest, onSpeak, readMode, listenMode }) {
  const isClient = turn.speaker === "client";
  const size = latest ? "text-[2rem] leading-[1.2] md:text-[2.6rem]" : "text-lg leading-snug";

  return (
    <article
      className={`animate-rise rounded-2xl border p-5 ${
        latest ? "border-primary/30 bg-card shadow-sm" : "border-border bg-card/60"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.1em] ${
            isClient ? "bg-primary/12 text-primary" : "bg-secondary text-secondary-foreground"
          }`}
        >
          {isClient ? "Client" : "Caregiver"}
        </span>
        {listenMode && onSpeak ? (
          <button
            type="button"
            onClick={() => onSpeak(turn)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            aria-label="Play this again"
          >
            <Volume2 className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {readMode ? (
        <p className={`mt-3 font-heading font-semibold tracking-tight ${size}`}>{turn.translated || turn.original}</p>
      ) : null}

      {latest && turn.translated && turn.translated !== turn.original ? (
        <p className="mt-2 text-sm text-muted-foreground">{turn.original}</p>
      ) : null}
    </article>
  );
}