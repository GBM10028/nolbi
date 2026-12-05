import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, ScanLine } from "lucide-react";
import { base44 } from "@/api/base44Client";
import CameraCapture from "@/components/devices/CameraCapture";
import { useConsent } from "@/lib/useConsent";
import { scanEnvironment } from "@/lib/server-fns";

const ROOMS = ["Bathroom", "Bedroom", "Kitchen", "Living room", "Hallway"];

const SEVERITY = {
  high: "border-destructive/40 bg-destructive/5 text-destructive",
  medium: "border-accent bg-accent/60 text-accent-foreground",
  low: "border-border bg-secondary text-secondary-foreground",
};

export default function RoomScan({ clientId }) {
  const scan = useServerFn(scanEnvironment);
  const { has, loading: consentLoading } = useConsent();
  const [room, setRoom] = useState("Bathroom");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [recent, setRecent] = useState([]);

  const load = async () => {
    if (!clientId) return;
    const page = await base44.entities.EnvironmentScan.filter(
      { client_id: clientId },
      { sort: "-created_date", limit: 4 },
    );
    setRecent(page.items || []);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientId]);

  const handleImage = async (image) => {
    setBusy(true);
    setError("");
    try {
      const blob = await (await fetch(image)).blob();
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({
        file: new File([blob], "room.jpg", { type: "image/jpeg" }),
      });
      const draft = await scan({ data: { file_uri, room } });
      setResult(draft);
      await base44.entities.EnvironmentScan.create({
        client_id: clientId || "",
        room,
        summary: draft.summary,
        findings: draft.findings,
      });
      await load();
    } catch {
      setError("The scan didn't finish. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <ScanLine className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-semibold">Scan the room</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Point the iPad at the room and it lists what could cause a fall or a scald. Only the findings go into the
            record; the photo stays in private storage and is never shown or given a public link.
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {ROOMS.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setRoom(option)}
            className={`min-h-[40px] rounded-full border px-3.5 text-sm font-semibold transition-colors ${
              room === option ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {consentLoading ? null : has("camera") ? (
          <CameraCapture onImage={handleImage} busy={busy} />
        ) : (
          <div className="rounded-xl border border-border bg-secondary/60 p-4">
            <p className="text-sm font-semibold">Camera consent not recorded</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Written consent for the camera and room photos is needed before a room can be checked.
            </p>
            <Link
              to="/consent"
              className="mt-3 inline-flex min-h-[44px] items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
            >
              Record consent
            </Link>
          </div>
        )}
      </div>

      {busy ? (
        <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Looking at the {room.toLowerCase()}…
        </p>
      ) : null}

      {error ? <p className="mt-4 text-sm text-destructive">{error}</p> : null}

      {result && !busy ? (
        <div className="mt-4 rounded-xl border border-border bg-background p-4">
          <p className="text-sm font-semibold">{result.summary || "Scan finished."}</p>
          {result.findings.length === 0 ? (
            result.summary ? null : (
              <p className="mt-2 text-sm text-muted-foreground">Nothing in this room needs fixing right now.</p>
            )
          ) : (
            <ul className="mt-3 space-y-2">
              {result.findings.map((finding, index) => (
                <li key={index} className={`rounded-lg border p-3 ${SEVERITY[finding.severity] || SEVERITY.low}`}>
                  <p className="text-sm font-semibold">{finding.label}</p>
                  <p className="mt-1 text-sm opacity-90">{finding.action}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      {recent.length > 0 ? (
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Earlier scans</p>
          <ul className="mt-2 space-y-1.5">
            {recent.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2">
                <span className="text-sm font-medium">
                  {entry.room} · {(entry.findings || []).length} finding{(entry.findings || []).length === 1 ? "" : "s"}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(entry.created_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}