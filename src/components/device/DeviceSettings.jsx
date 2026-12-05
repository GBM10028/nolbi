import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Settings2 } from "lucide-react";
import { LANGUAGES } from "@/lib/languages";
import { usePreferences } from "@/lib/preferences";

const MODES = [
  { value: "read", label: "Read" },
  { value: "listen", label: "Listen" },
  { value: "both", label: "Both" },
];

const TEXT_SIZES = [
  { value: 1, label: "A" },
  { value: 1.15, label: "A+" },
  { value: 1.35, label: "A++" },
];

function Field({ label, children }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      {children}
    </div>
  );
}

function OptionRow({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={String(option.value)}
          type="button"
          onClick={() => onChange(option.value)}
          className={`min-h-[44px] rounded-xl border px-4 text-sm font-medium transition-colors ${
            value === option.value
              ? "border-primary bg-primary/12 text-foreground"
              : "border-border text-muted-foreground hover:border-primary/40"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default function DeviceSettings() {
  const { prefs, setPref } = usePreferences();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          aria-label="Settings"
        >
          <Settings2 className="h-5 w-5" />
        </button>
      </SheetTrigger>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="font-display text-2xl">Device settings</SheetTitle>
        </SheetHeader>

        <div className="mt-7 space-y-7 pb-10">
          <Field label="Client language">
            <OptionRow
              options={LANGUAGES.map((language) => ({ value: language.code, label: language.native }))}
              value={prefs.clientLang}
              onChange={(clientLang) => setPref({ clientLang })}
            />
          </Field>

          <Field label="Caregiver language">
            <OptionRow
              options={LANGUAGES.map((language) => ({ value: language.code, label: language.label }))}
              value={prefs.caregiverLang}
              onChange={(caregiverLang) => setPref({ caregiverLang })}
            />
          </Field>

          <Field label="How the client receives words">
            <OptionRow options={MODES} value={prefs.outputMode} onChange={(outputMode) => setPref({ outputMode })} />
          </Field>

          <Field label="Text size">
            <OptionRow options={TEXT_SIZES} value={prefs.textScale} onChange={(textScale) => setPref({ textScale })} />
          </Field>

          <Field label="Contrast">
            <OptionRow
              options={[
                { value: "normal", label: "Normal" },
                { value: "high", label: "High contrast" },
              ]}
              value={prefs.contrast}
              onChange={(contrast) => setPref({ contrast })}
            />
          </Field>

          <Field label="Speaking speed">
            <div className="flex gap-2">
              {[
                { value: 0.7, label: "Slower" },
                { value: 0.9, label: "Normal" },
                { value: 1.1, label: "Faster" },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setPref({ speechRate: option.value })}
                  className={`min-h-[44px] flex-1 rounded-xl border px-3 text-sm font-medium transition-colors ${
                    prefs.speechRate === option.value
                      ? "border-primary bg-primary/12 text-foreground"
                      : "border-border text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Speak automatically">
            <OptionRow
              options={[
                { value: true, label: "On" },
                { value: false, label: "Off" },
              ]}
              value={prefs.autoSpeak}
              onChange={(autoSpeak) => setPref({ autoSpeak })}
            />
          </Field>
        </div>
      </SheetContent>
    </Sheet>
  );
}