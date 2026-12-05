import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Download, Loader2 } from "lucide-react";
import AppNav from "@/components/AppNav";
import ReportView from "@/components/report/ReportView";
import ShareLinkPanel from "@/components/report/ShareLinkPanel";
import { buildMonthlyReport } from "@/lib/server-fns";
import { currentMonth, recentMonths } from "@/lib/reports";
import { downloadReportPdf } from "@/lib/reportPdf";
import { useClientData } from "@/lib/useClientData";

export const Route = createFileRoute("/_authed/report")({
  head: () => ({ meta: [{ title: "Monthly report — NOLBI" }] }),
  component: ReportPage,
});

function ReportPage() {
  const { client, loading } = useClientData();
  const months = useMemo(() => recentMonths(6), []);
  const [month, setMonth] = useState(currentMonth());
  const [report, setReport] = useState(null);
  const [busy, setBusy] = useState(false);
  const build = useServerFn(buildMonthlyReport);

  useEffect(() => {
    if (!client) return;
    setBusy(true);
    build({ data: { client_id: client.id, month } })
      .then((result) => setReport(result))
      .catch(() => setReport(null))
      .finally(() => setBusy(false));
  }, [client, month, build]);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-2.5">
          <Link
            to="/home"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary"
            aria-label="Back to home"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold leading-tight">Monthly care report</p>
            <p className="text-xs text-muted-foreground">For family and the care team</p>
          </div>
        </div>
        <div className="mx-auto max-w-3xl px-3 pb-2">
          <AppNav />
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-5">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={month}
            onChange={(event) => setMonth(event.target.value)}
            aria-label="Report month"
            className="min-h-[44px] rounded-xl border border-input bg-card px-3 text-sm font-medium outline-none focus:ring-2 focus:ring-ring"
          >
            {months.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => report && downloadReportPdf(report)}
            disabled={!report}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </button>
        </div>

        {loading || busy ? (
          <div className="flex justify-center py-16 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : !client ? (
          <p className="py-16 text-center text-sm text-muted-foreground">Set up the client profile first.</p>
        ) : report ? (
          <>
            <div className="rounded-2xl border border-border bg-card p-5">
              <ReportView report={report} />
            </div>
            <ShareLinkPanel clientId={client.id} month={month} />
          </>
        ) : (
          <p className="py-16 text-center text-sm text-muted-foreground">
            Couldn't build this month's report. Try another month.
          </p>
        )}
      </main>
    </div>
  );
}