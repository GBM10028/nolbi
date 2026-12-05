import { RotateCcw, X } from "lucide-react";

export default function TvDisplay({ turn, onClose, onSpeak }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black text-white">
      <div className="flex items-center justify-between gap-3 px-5 py-3">
        <span className="text-[11px] uppercase tracking-[0.2em] text-white/50">On the TV · mirrored from this device</span>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/30 px-3 py-1.5 text-sm font-semibold text-white/80"
        >
          <X className="h-4 w-4" /> Exit
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
        {turn ? (
          <>
            <p className="text-xs uppercase tracking-[0.25em] text-white/50">
              {turn.speaker === "client" ? "Client said" : "Caregiver said"}
            </p>
            <p className="mt-6 font-display text-[clamp(2.25rem,9vw,6.5rem)] font-semibold leading-[1.05]">
              {turn.translated || turn.original}
            </p>
            {turn.translated && turn.translated !== turn.original ? (
              <p className="mt-6 text-2xl text-white/45">{turn.original}</p>
            ) : null}
          </>
        ) : (
          <p className="text-3xl text-white/60">Nothing said yet. Start talking on the device.</p>
        )}
      </div>

      <div className="px-8 pb-10 text-center">
        <button
          type="button"
          onClick={() => turn && onSpeak(turn)}
          className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 text-lg font-semibold text-black"
        >
          <RotateCcw className="h-5 w-5" />
          Say it again
        </button>
      </div>
    </div>
  );
}