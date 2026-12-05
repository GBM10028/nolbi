import { Activity, HeartHandshake, Gauge } from "lucide-react";

const PILLARS = [
  {
    icon: Activity,
    title: "Progress, tracked",
    body: "Daily function, clinical and psychosocial tasks each keep their own record, so the care team sees what is holding and what is slipping.",
  },
  {
    icon: Gauge,
    title: "Communication that adjusts",
    body: "Caption size, speaking pace and whether words are read, heard or both follow the client's hearing, reading and current level of function.",
  },
  {
    icon: HeartHandshake,
    title: "Clinical and psychosocial",
    body: "Medication, safety and health tasks sit beside mood, connection and daily-living goals, so both get planned for in the same visit.",
  },
];

export default function AdaptiveCare() {
  return (
    <section id="care-plan" className="border-y border-border bg-secondary/40">
      <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Personalized care plan</p>
          <h2 className="mt-3 font-display text-[2.1rem] font-semibold leading-tight tracking-tight">
            The plan adapts to the person, not the diagnosis.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Every completed task and every conversation feeds the plan. As needs and function change, NOLBI changes how
            it speaks, how large it writes and how much it asks the client to carry.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-2xl border border-border bg-card p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>

        <p className="mt-8 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Strategies are drafted for the caregiver and approved by the clinician. NOLBI does not diagnose or treat, and
          it is not a hearing aid.
        </p>
      </div>
    </section>
  );
}