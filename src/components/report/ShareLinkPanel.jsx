import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, Link2, Loader2 } from "lucide-react";
import { createReportShare } from "@/lib/server-fns";

export default function ShareLinkPanel({ clientId, month }) {
  const create = useServerFn(createReportShare);
  const [share, setShare] = useState(null);
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);

  const url = share ? `${window.location.origin}/shared-report/${share.token}` : "";

  const makeLink = async () => {
    setPending(true);
    try {
      const result = await create({ data: { client_id: clientId, month } });
      setShare(result);
      setCopied(false);
    } finally {
      setPending(false);
    }
  };

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
  };

  return (
    <div className="rounded-xl border border-border bg-background p-3.5">
      <p className="text-sm font-semibold">Share with family or the PCP</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        Creates a read-only link to this month's report. It stops working after 7 days.
      </p>

      {share ? (
        <div className="mt-2.5 space-y-2">
          <p className="break-all rounded-lg border border-border bg-card px-2.5 py-2 text-xs text-muted-foreground">
            {url}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy link"}
            </button>
            <span className="text-[11px] text-muted-foreground">
              Expires {new Date(share.expires_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </span>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={makeLink}
          disabled={pending}
          className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-secondary disabled:opacity-50"
        >
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Link2 className="h-3.5 w-3.5" />}
          Create link
        </button>
      )}
    </div>
  );
}