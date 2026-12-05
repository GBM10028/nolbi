import { useEffect, useRef, useState } from "react";
import { Droplets } from "lucide-react";
import { usePreferences } from "@/lib/preferences";

export default function WaterSafeCard() {
  const { prefs, setPref } = usePreferences();
  const [on, setOn] = useState(false);
  const [note, setNote] = useState("");
  const lockRef = useRef(null);
  const previousMode = useRef(prefs.outputMode);

  useEffect(() => {
    if (!on) return undefined;
    let active = true;
    const hold = async () => {
      try {
        const lock = await navigator.wakeLock?.request("screen");
        if (active) lockRef.current = lock;
      } catch {
        if (active) setNote("The screen may still dim. Keep the device plugged in.");
      }
    };
    hold();
    return () => {
      active = false;
      lockRef.current?.release?.();
      lockRef.current = null;
    };
  }, [on]);

  const toggle = () => {
    if (on) {
      setPref({ outputMode: previousMode.current });
      setNote("");
      setOn(false);
      return;
    }
    previousMode.current = prefs.outputMode;
    setPref({ outputMode: "listen" });
    setOn(true);
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <Droplets className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-semibold">Bathing and water</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            In the bathroom the client is not looking at the screen — they are listening. Water-safe mode speaks every
            line through the headset and keeps the device awake.
          </p>
        </div>
      </div>

      <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
        <li>· Words are spoken, not read: the screen keeps one huge line for the caregiver.</li>
        <li>· The screen stays awake so it doesn't lock mid-shower.</li>
        <li>· Keep the iPad in a waterproof sleeve or mounted outside the splash zone — it is not waterproof itself.</li>
      </ul>

      <button
        type="button"
        onClick={toggle}
        className={`mt-4 inline-flex min-h-[44px] items-center rounded-xl px-4 text-sm font-semibold ${
          on ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:bg-secondary"
        }`}
      >
        {on ? "Water-safe mode is on — tap to end" : "Turn on water-safe mode"}
      </button>
      {note ? <p className="mt-2 text-xs text-muted-foreground">{note}</p> : null}
    </section>
  );
}