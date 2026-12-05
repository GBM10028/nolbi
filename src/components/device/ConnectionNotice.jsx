import { WifiOff, Wifi } from "lucide-react";

export default function ConnectionNotice({ offline, weak }) {
  if (!offline && !weak) return null;

  return (
    <div className="flex items-center justify-center gap-2 border-b border-border bg-accent/60 px-4 py-2 text-center text-xs font-semibold text-accent-foreground">
      {offline ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
      {offline
        ? "No connection — saved phrases and earlier translations still work."
        : "Wi-Fi is weak — a reply may take a moment longer."}
    </div>
  );
}