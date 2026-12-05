import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import AppNav from "@/components/AppNav";
import HeadsetCard from "@/components/devices/HeadsetCard";
import RoomScan from "@/components/devices/RoomScan";
import TvCard from "@/components/devices/TvCard";
import WaterSafeCard from "@/components/devices/WaterSafeCard";
import { useClientData } from "@/lib/useClientData";

export const Route = createFileRoute("/_authed/devices")({
  head: () => ({ meta: [{ title: "Devices and room — NOLBI" }] }),
  component: DevicesPage,
});

function DevicesPage() {
  const { client } = useClientData();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Link
              to="/caregiver"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary"
              aria-label="Back to the caregiver screen"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <p className="text-sm font-semibold leading-tight">Devices and room</p>
              <p className="text-xs text-muted-foreground">
                The iPad, the TV, the headset — {client?.preferred_name || client?.first_name || "this client"}
              </p>
            </div>
          </div>
          <AppNav />
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl space-y-4 px-4 py-6">
        <RoomScan clientId={client?.id} />
        <div className="grid gap-4 md:grid-cols-2">
          <TvCard />
          <HeadsetCard />
        </div>
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-base font-semibold">Consent and data</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Written consent for audio, camera and care data — and a plain list of what is never stored.
          </p>
          <Link
            to="/consent"
            className="mt-3 inline-flex min-h-[44px] items-center rounded-xl border border-border px-4 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary"
          >
            Open consent and data handling
          </Link>
        </section>

        <WaterSafeCard />
      </main>
    </div>
  );
}