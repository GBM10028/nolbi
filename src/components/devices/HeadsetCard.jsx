import { Headphones, Volume2 } from "lucide-react";
import { usePreferences } from "@/lib/preferences";
import { useSpeaker } from "@/lib/speech";
import { QUICK_PHRASES, bcp47 } from "@/lib/languages";

export default function HeadsetCard() {
  const { prefs } = usePreferences();
  const { speak } = useSpeaker({ rate: prefs.speechRate });
  const phrase = QUICK_PHRASES.find((item) => item.id === "water") || QUICK_PHRASES[0];

  const test = () => {
    const text = phrase?.[prefs.clientLang] || phrase?.en || "Hello, can you hear me?";
    speak(text, bcp47(prefs.clientLang));
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <Headphones className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-semibold">Headset</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Pair the headset in the iPad's Bluetooth settings. Every line plays through whatever audio the iPad is
            using, so the client hears it privately — even with the screen turned away or across a noisy room.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={test}
        className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary"
      >
        <Volume2 className="h-4 w-4" />
        Test the voice
      </button>
      <p className="mt-2 text-xs text-muted-foreground">Speaks a comfort phrase in {prefs.clientLang.toUpperCase()}.</p>
    </section>
  );
}