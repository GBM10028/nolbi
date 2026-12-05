import { ChevronLeft, ChevronRight } from "lucide-react";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const pad = (value) => String(value).padStart(2, "0");

export function dayKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export default function MonthGrid({ month, onShift, appointmentsByDate, selected, onSelect }) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = new Date(first);
  start.setDate(1 - first.getDay());
  const cells = Array.from({ length: 42 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });
  const today = dayKey(new Date());

  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <p className="font-display text-lg font-semibold">
          {month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        </p>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => onShift(-1)}
            aria-label="Previous month"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onShift(1)}
            aria-label="Next month"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {WEEKDAYS.map((label) => (
          <span key={label}>{label.slice(0, 1)}</span>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((day) => {
          const key = dayKey(day);
          const visits = appointmentsByDate[key] || [];
          const inMonth = day.getMonth() === month.getMonth();
          const isSelected = key === selected;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              className={`flex min-h-[52px] flex-col items-center justify-start rounded-lg border px-1 py-1.5 text-sm transition-colors ${
                isSelected
                  ? "border-primary bg-primary text-primary-foreground"
                  : inMonth
                    ? "border-transparent hover:bg-secondary"
                    : "border-transparent text-muted-foreground/50"
              }`}
            >
              <span className={key === today && !isSelected ? "font-bold text-primary" : "font-medium"}>
                {day.getDate()}
              </span>
              {visits.length ? (
                <span
                  className={`mt-1 h-1.5 w-1.5 rounded-full ${isSelected ? "bg-primary-foreground" : "bg-primary"}`}
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}