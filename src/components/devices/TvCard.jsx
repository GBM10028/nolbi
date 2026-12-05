import { Link } from "@tanstack/react-router";
import { MonitorPlay } from "lucide-react";

export default function TvCard() {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <MonitorPlay className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-semibold">Show it on the TV</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Every word can fill the television, so it reads across the room — in the shower, from the doorway, from
            the bed.
          </p>
        </div>
      </div>

      <ol className="mt-4 space-y-2 text-sm text-muted-foreground">
        <li>1. Mirror the iPad to the TV with AirPlay, or plug in an HDMI adapter.</li>
        <li>2. Open the conversation screen and tap the TV button.</li>
        <li>3. The last thing said fills the screen in huge type while the iPad stays in your hand.</li>
      </ol>

      <Link
        to="/device"
        className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
      >
        Open the conversation screen
      </Link>
    </section>
  );
}