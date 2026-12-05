import { Droplets, MonitorPlay, ScanLine } from "lucide-react";

const ITEMS = [
  {
    icon: ScanLine,
    title: "The iPad looks at the room",
    body: "Point the camera at the bathroom or hallway and it lists what could cause a fall or a scald. Only the findings are saved to the record.",
  },
  {
    icon: MonitorPlay,
    title: "The TV shows the words",
    body: "Mirror the device to any television and every line fills the screen in huge type, readable from across the room.",
  },
  {
    icon: Droplets,
    title: "The headset carries the voice",
    body: "During a shower the client listens through a paired headset while the caregiver keeps the device outside the splash zone.",
  },
];

export default function RoomReady() {
  return (
    <section id="room" className="border-y border-border bg-card/60">
      <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Built for the room</p>
        <h2 className="mt-3 max-w-2xl font-display text-3xl font-semibold tracking-tight md:text-4xl">
          One tablet, wired into the room around it.
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {ITEMS.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-2xl border border-border bg-background p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}