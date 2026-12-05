import { useEffect, useState } from "react";
import { Lock, ArrowLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";

const PIN_KEY = "nolbi.devicePin";
const LEGACY_KEY = "tandem.pin";
const HASH = /^[0-9a-f]{64}$/;

async function hashPin(pin) {
  const bytes = new TextEncoder().encode(`nolbi-device-pin:${pin}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export default function PinGate({ onUnlock }) {
  const [stored, setStored] = useState(null);
  const [ready, setReady] = useState(false);
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const settingUp = ready && !stored;

  useEffect(() => {
    window.localStorage.removeItem(LEGACY_KEY);
    const value = window.localStorage.getItem(PIN_KEY);
    setStored(value && HASH.test(value) ? value : null);
    setReady(true);
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    if (settingUp) {
      if (pin.length < 4) {
        setError("Choose at least 4 digits.");
        return;
      }
      if (pin !== confirm) {
        setError("The two PINs don't match.");
        setConfirm("");
        return;
      }
      const digest = await hashPin(pin);
      window.localStorage.setItem(PIN_KEY, digest);
      setStored(digest);
      onUnlock();
      return;
    }

    if ((await hashPin(pin)) === stored) {
      onUnlock();
    } else {
      setError("That PIN didn't match. Try again.");
      setPin("");
    }
  };

  const field = (value, onChange, label) => (
    <input
      value={value}
      onChange={(event) => {
        onChange(event.target.value.replace(/\D/g, "").slice(0, 6));
        setError("");
      }}
      inputMode="numeric"
      autoComplete="off"
      placeholder="••••"
      className="min-h-[64px] w-full rounded-2xl border border-input bg-card text-center text-3xl tracking-[0.4em] outline-none focus:ring-2 focus:ring-ring"
      aria-label={label}
    />
  );

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-12">
      <Link
        to="/device"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to the client screen
      </Link>

      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
        <Lock className="h-6 w-6" />
      </span>
      <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight">
        {settingUp ? "Set this device's PIN" : "Caregiver screen"}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {settingUp
          ? "Choose a PIN only the care team knows. It is asked for every time this device is unlocked."
          : "Enter the device PIN to see the care plan, rapport notes and visit notes."}
      </p>

      <form onSubmit={submit} className="mt-8 space-y-3">
        {field(pin, setPin, settingUp ? "New device PIN" : "Device PIN")}
        {settingUp ? field(confirm, setConfirm, "Confirm device PIN") : null}
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <button
          type="submit"
          disabled={!ready || pin.length < 4 || (settingUp && confirm.length < 4)}
          className="min-h-[52px] w-full rounded-2xl bg-primary text-base font-semibold text-primary-foreground transition-opacity disabled:opacity-40"
        >
          {settingUp ? "Set PIN" : "Unlock"}
        </button>
      </form>

      <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
        {settingUp
          ? "This PIN stays on this device. Ask an administrator to reset it if it is forgotten."
          : "Your session still decides which records you can open — the PIN keeps the screen closed on a shared device."}
      </p>
    </div>
  );
}