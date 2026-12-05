import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { MessageSquareText } from "lucide-react";
import { QUICK_PHRASES, languageNative, phraseIn } from "@/lib/languages";
import { usePreferences } from "@/lib/preferences";

export default function QuickPhrases({ onPick }) {
  const { prefs } = usePreferences();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          className="flex h-14 w-14 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          aria-label="Quick phrases"
        >
          <MessageSquareText className="h-5 w-5" />
        </button>
      </SheetTrigger>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="font-display text-2xl">Quick phrases</SheetTitle>
          <p className="text-sm text-muted-foreground">
            Pre-approved for care tasks. Shown in {languageNative(prefs.clientLang)} and spoken aloud — works with no
            connection.
          </p>
        </SheetHeader>

        <div className="mt-6 space-y-2 pb-10">
          {QUICK_PHRASES.map((phrase) => {
            const localised = phraseIn(phrase, prefs.clientLang);
            return (
              <button
                key={phrase.id}
                type="button"
                onClick={() => onPick(localised)}
                className="w-full rounded-xl border border-border bg-card px-4 py-3 text-left transition-colors hover:border-primary/50 hover:bg-secondary/60"
              >
                <p className="font-heading text-lg font-semibold leading-snug">{localised}</p>
                {localised !== phrase.en ? (
                  <p className="mt-1 text-sm text-muted-foreground">{phrase.en}</p>
                ) : null}
              </button>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}