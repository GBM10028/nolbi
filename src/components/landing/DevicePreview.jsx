import { Mic, Volume2, Type, Languages } from "lucide-react";

export default function DevicePreview() {
  return (
    <div className="relative">
      <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-accent/70 via-secondary/40 to-transparent blur-2xl" />
      <div className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-[0_30px_80px_-40px_rgba(40,20,10,0.45)]">
        <div className="flex items-center justify-between border-b border-border bg-secondary/50 px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-primary" />
            <span className="text-sm font-semibold tracking-wide">Rosa M.</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground">
            <Languages className="h-3.5 w-3.5" />
            Español
          </span>
        </div>

        <div className="space-y-5 px-6 py-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Caregiver said
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Are you in pain right now?</p>
          </div>

          <p className="font-heading text-[2.1rem] font-semibold leading-[1.15] tracking-tight">
            ¿Tiene dolor ahora?
          </p>

          <div className="flex items-center gap-3">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
              <Mic className="h-6 w-6" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-medium">Escuchar</p>
              <p className="text-xs text-muted-foreground">Tap once. Nothing else to learn.</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-border bg-secondary/40 px-4 py-3 text-xs font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-2.5 py-1">
            <Type className="h-3.5 w-3.5" /> Read
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-2.5 py-1">
            <Volume2 className="h-3.5 w-3.5" /> Listen
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 text-primary-foreground">
            Both
          </span>
        </div>
      </div>
    </div>
  );
}