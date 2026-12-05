import { QUICK_PHRASES } from "@/lib/languages";
import { usePreferences } from "@/lib/preferences";
import { useSpeaker } from "@/lib/speech";

const COMFORT_IDS = ["slow", "family", "water"];

function Row({ label, value }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm leading-relaxed">{value}</p>
    </div>
  );
}

export default function RapportCard({ client }) {
  const { prefs } = usePreferences();
  const { speak } = useSpeaker({ rate: prefs.speechRate });
  const phrases = COMFORT_IDS.map((id) => QUICK_PHRASES.find((phrase) => phrase.id === id)).filter(Boolean);

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="text-base font-semibold">Rapport</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Start with {client.preferred_name || client.first_name}. What matters to them comes first, not the tasks.
      </p>

      <div className="mt-4 space-y-4">
        <Row label="Call them" value={client.preferred_name || client.first_name} />
        <Row label="Enjoys" value={client.hobbies} />
        <Row label="Culture and faith" value={[client.culture, client.faith].filter(Boolean).join(" · ")} />
        <Row label="Food" value={client.diet} />
        <Row label="Family" value={client.family} />
      </div>

      <div className="mt-5">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Comfort phrases in {client.language === "es" ? "Spanish" : "their language"}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {phrases.map((phrase) => (
            <button
              key={phrase.id}
              type="button"
              onClick={() => speak(phrase[client.language] || phrase.en, client.language === "es" ? "es-ES" : "en-US")}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:border-primary/50"
            >
              {phrase[client.language] || phrase.en}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}