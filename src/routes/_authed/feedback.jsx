import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, MessageSquareWarning } from "lucide-react";
import AppNav from "@/components/AppNav";
import FeedbackForm from "@/components/feedback/FeedbackForm";

export const Route = createFileRoute("/_authed/feedback")({
  validateSearch: (search) => ({ from: search.from }),
  head: () => ({ meta: [{ title: "Report a problem — NOLBI" }] }),
  component: FeedbackPage,
});

function FeedbackPage() {
  const { from } = Route.useSearch();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-2.5">
          <Link
            to="/home"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary"
            aria-label="Back to home"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 truncate text-sm font-semibold leading-tight">
              <MessageSquareWarning className="h-4 w-4 text-primary" />
              Report a problem
            </p>
            <p className="text-xs text-muted-foreground">Pilot feedback for the Nolbi team.</p>
          </div>
        </div>
        <div className="mx-auto max-w-3xl px-3 pb-2">
          <AppNav />
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-5">
        <FeedbackForm initialScreen={from} />
      </main>
    </div>
  );
}