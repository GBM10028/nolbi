import { Link } from "@tanstack/react-router";
import { MessageSquareWarning } from "lucide-react";

export default function FeedbackPrompt() {
  return (
    <Link
      to="/feedback"
      search={{ from: "home" }}
      className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-card p-4 transition-colors hover:border-primary/40"
    >
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <MessageSquareWarning className="h-4 w-4 text-primary" />
          Something not working?
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Tell the pilot team what got in the way during a visit.
        </p>
      </div>
      <span className="shrink-0 text-sm font-semibold text-primary">Report</span>
    </Link>
  );
}