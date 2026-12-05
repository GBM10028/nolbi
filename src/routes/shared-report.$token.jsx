import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Download, Loader2 } from "lucide-react";
import ReportView from "@/components/report/ReportView";
import { readSharedReport } from "@/lib/server-fns";
import { downloadReportPdf } from "@/lib/reportPdf";

export const Route = createFileRoute("/shared-report/$token")({
  ssr: false,
  head: () => ({
    meta: [{ title: "Care report — NOLBI" }, { name: "robots", content: "noindex" }],
  }),
  component: SharedReportPage,
});

function SharedReportPage() {
  const { token } = Route.useParams();
  const read = useServerFn(readSharedReport);
  const [state, setState] = useState({ loading: true, status: "loading" });

  useEffect(() => {
    read({ data: { token } })
      .then((result) => setState({ ...result, loading: false }))
      .catch(() => setState({ loading: false, status: "missing" }));
  }, [token, read]);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">NOLBI</p>
            <p className="text-sm font-semibold leading-tight">Shared care report</p>
          </div>
          {state.status === "ok" ? (
            <button
              type="button"
              onClick={() => downloadReportPdf(state.report)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-secondary"
            >
              <Download className="h-3.5 w-3.5" />
              Download PDF
            </button>
          ) : null}
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6">
        {state.loading ? (
          <div className="flex justify-center py-20 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : state.status === "ok" ? (
          <>
            <div className="rounded-2xl border border-border bg-card p-5">
              <ReportView report={state.report} />
            </div>
            <p className="mt-4 text-center text-xs text-muted-foreground">
              Read-only report shared by the care team. This link stops working on{" "}
              {new Date(state.expiresAt).toLocaleDateString("en-US", { month: "long", day: "numeric" })}.
            </p>
          </>
        ) : (
          <div className="mx-auto max-w-md py-20 text-center">
            <h1 className="font-display text-2xl font-semibold">
              {state.status === "expired" ? "This link has expired" : "This report isn't available"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Ask the care team to share a new link to this month's report.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}