import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ClipboardCheck,
  FileText,
  HeartHandshake,
  Languages,
  Mic,
  PhoneCall,
  ShieldCheck,
  Type,
  Volume2,
} from "lucide-react";
import AdaptiveCare from "@/components/landing/AdaptiveCare";
import DevicePreview from "@/components/landing/DevicePreview";
import RoomReady from "@/components/landing/RoomReady";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NOLBI — speak once, be understood in two languages" },
      {
        name: "description",
        content:
          "A handheld communication device for seniors and their caregivers: two-way translation with large captions and amplified speech, plus a clinician-reviewed care plan.",
      },
    ],
  }),
  component: LandingPage,
});

const CLIENT_FEATURES = [
  {
    icon: Type,
    title: "Large text, always",
    body: "Every word the caregiver says appears in 32-point type or larger, high contrast, one idea at a time.",
  },
  {
    icon: Volume2,
    title: "Amplified speech",
    body: "The client's own language, spoken at their pace and volume, through headphones, a neckloop or their hearing aids.",
  },
  {
    icon: Languages,
    title: "Their own language",
    body: "The caregiver speaks English; the client hears and reads Spanish, Mandarin or Tagalog — and can answer in theirs.",
  },
];

const CAREGIVER_FEATURES = [
  {
    icon: HeartHandshake,
    title: "Rapport at a glance",
    body: "Preferred name, the topics they enjoy, cultural notes and comfort phrases — so the first minute goes right.",
  },
  {
    icon: ClipboardCheck,
    title: "Care plan and teach-back",
    body: "Today's ADL and IADL tasks, medication purpose in plain language, and a teach-back check on what landed.",
  },
  {
    icon: FileText,
    title: "Visit notes, drafted",
    body: "Start and end the conversation; the device drafts the note for the caregiver to review before it reaches the RN.",
  },
  {
    icon: PhoneCall,
    title: "Interpreter, one tap",
    body: "For consent, discharge and medication changes, the device logs the moment and dials the agency's interpreter line.",
  },
];

const METRICS = [
  { value: "50%", label: "fewer caregiver refusals" },
  { value: "30%", label: "longer caregiver retention" },
  { value: "85%", label: "teach-back comprehension" },
  { value: "4.0", label: "“I feel understood” average" },
  { value: "1.5s", label: "speech-to-speech at p90" },
  { value: "30%", label: "less documentation time" },
];

function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Mic className="h-4 w-4" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-heading text-lg font-semibold tracking-tight">NOLBI</span>
              <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                No One Left Behind
              </span>
            </span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
            <a href="#client" className="transition-colors hover:text-foreground">For the client</a>
            <a href="#caregiver" className="transition-colors hover:text-foreground">For the caregiver</a>
            <a href="#care-plan" className="transition-colors hover:text-foreground">Care plan</a>
            <a href="#room" className="transition-colors hover:text-foreground">In the room</a>
            <a href="#pilot" className="transition-colors hover:text-foreground">Pilot</a>
          </nav>
          <Link
            to="/device"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Open device
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <section className="surface overflow-hidden border-b border-border">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-16 md:grid-cols-[1.05fr_0.95fr] md:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Seniors · Family caregivers · Care teams
            </span>
            <h1 className="mt-6 font-display text-[2.75rem] font-semibold leading-[1.03] tracking-tight md:text-[3.6rem]">
              Speak once. Be understood in two languages.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              NOLBI is a handheld communication device for seniors and the people who care for them. A caregiver's
              voice becomes large captions and amplified speech in the senior's own language — and the answer comes
              back the same way. Built for hearing loss, low vision and low literacy, so a senior never turns away a
              caregiver who speaks another language, and no one is left without care.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                to="/device"
                className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-primary px-7 text-base font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Start a conversation
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#how"
                className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-border bg-card px-7 text-base font-semibold transition-colors hover:bg-secondary"
              >
                How it works
              </a>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              Pilot-ready MVP · 3 languages · clinician-reviewed output
            </p>
          </div>

          <DevicePreview />
        </div>
      </section>

      <section id="client" className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">For the client</p>
          <h2 className="mt-3 font-display text-[2.1rem] font-semibold leading-tight tracking-tight">
            One button. No menus. Nothing to learn.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            The client screen is a single talk button with everything else optional. No swipes, no long presses,
            no icons without a word beside them. The senior hears and reads their caregiver in their own language,
            so a new face at the door is someone to talk to, not someone to turn away.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {CLIENT_FEATURES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-2xl border border-border bg-card p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="caregiver" className="border-y border-border bg-card">
        <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
          <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">For the caregiver</p>
              <h2 className="mt-3 font-display text-[2.1rem] font-semibold leading-tight tracking-tight">
                Everything a care conversation needs, in the caregiver's own language.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                The caregiver's interface language is set separately from the client's. Starting a visit takes
                three taps or fewer.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {CAREGIVER_FEATURES.map(({ icon: Icon, title, body }) => (
                <div key={title} className="rounded-2xl border border-border bg-background p-5">
                  <Icon className="h-5 w-5 text-primary" />
                  <h3 className="mt-4 text-base font-semibold">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <AdaptiveCare />

      <RoomReady />

      <section id="how" className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <div className="grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">How it works</p>
            <h2 className="mt-3 font-display text-[2.1rem] font-semibold leading-tight tracking-tight">
              One audio stream, three steps.
            </h2>
          </div>
          <ol className="space-y-5">
            {[
              ["Listen", "The caregiver taps once and speaks. Pauses of up to two seconds don't end the turn, because seniors speak slowly."],
              ["Translate", "Speech becomes text, then text in the client's language, using a glossary of their medication names, family names and places."],
              ["Deliver", "The client reads large captions and hears the words amplified at their pace — then answers in their own language."],
            ].map(([title, body], index) => (
              <li key={title} className="flex gap-5 rounded-2xl border border-border bg-card p-5">
                <span className="font-display text-2xl font-semibold text-primary">{index + 1}</span>
                <div>
                  <h3 className="text-base font-semibold">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="pilot" className="border-t border-border bg-secondary/50">
        <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Pilot targets</p>
              <h2 className="mt-3 font-display text-[2.1rem] font-semibold leading-tight tracking-tight">
                What the eight-week pilot measures.
              </h2>
            </div>
            <p className="max-w-sm text-sm text-muted-foreground">
              Five to ten clients who have refused or struggled with a caregiver because of language or hearing,
              with four weeks of baseline data before the device.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {METRICS.map((metric) => (
              <div key={metric.label} className="rounded-2xl border border-border bg-card p-5">
                <p className="font-display text-3xl font-semibold tracking-tight text-primary">{metric.value}</p>
                <p className="mt-2 text-xs leading-snug text-muted-foreground">{metric.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-card">
        <div className="mx-auto max-w-4xl px-5 py-14 text-center">
          <ShieldCheck className="mx-auto h-7 w-7 text-primary" />
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            NOLBI supports communication and care planning. A clinician reviews its output. It is a personal
            sound amplification and communication device — not a hearing aid — and it does not diagnose or treat.
          </p>
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-14 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-[1.9rem] font-semibold leading-tight tracking-tight">
              Start the conversation that care depends on.
            </h2>
            <p className="mt-2 text-sm text-primary-foreground/80">
              Set up in five minutes. One button for the client, a PIN for the caregiver.
            </p>
          </div>
          <Link
            to="/device"
            className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-primary-foreground px-7 text-base font-semibold text-primary transition-opacity hover:opacity-90"
          >
            Open the device
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium">NOLBI · No One Left Behind · Communication for seniors and their caregivers</p>
          <p>Pilot build · Clinician review required for all care-plan output</p>
        </div>
      </footer>
    </div>
  );
}