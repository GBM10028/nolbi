import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import AppNav from "@/components/AppNav";
import ConsentPanel from "@/components/consent/ConsentPanel";

export const Route = createFileRoute("/_authed/consent")({
  head: () => ({ meta: [{ title: "Consent and data — NOLBI" }] }),
  component: ConsentPage,
});

function ConsentPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Link
              to="/devices"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary"
              aria-label="Back to devices"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <p className="text-sm font-semibold leading-tight">Consent and data</p>
              <p className="text-xs text-muted-foreground">Who agreed to what, and what is never stored</p>
            </div>
          </div>
          <AppNav />
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-6">
        <ConsentPanel />
      </main>
    </div>
  );
}