import { useState } from "react";
import { Lock, ArrowLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";

export default function PinGate({ onUnlock }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const submit = (event) => {
    event.preventDefault();
    const stored = window.localStorage.getItem("tandem.pin") || "2468";
    if (pin === stored) {
      setError("");
      onUnlock();
    } else {
      setError("That PIN didn't match. Try again.");
      setPin("");
    }
  };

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
      <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight">Caregiver screen</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Enter the device PIN to see the care plan, rapport notes and visit notes.
      </p>

      <form onSubmit={submit} className="mt-8 space-y-3">
        <input
          value={pin}
          onChange={(event) => {
            setPin(event.target.value.replace(/\D/g, "").slice(0, 6));
            setError("");
          }}
          inputMode="numeric"
          autoComplete="off"
          placeholder="••••"
          className="min-h-[64px] w-full rounded-2xl border border-input bg-card text-center text-3xl tracking-[0.4em] outline-none focus:ring-2 focus:ring-ring"
          aria-label="Device PIN"
        />
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <button
          type="submit"
          disabled={pin.length < 4}
          className="min-h-[52px] w-full rounded-2xl bg-primary text-base font-semibold text-primary-foreground transition-opacity disabled:opacity-40"
        >
          Unlock
        </button>
      </form>

      <p className="mt-6 text-xs text-muted-foreground">
        This pilot device ships with the PIN 2468. Change it before the device leaves the office.
      </p>
    </div>
  );
}