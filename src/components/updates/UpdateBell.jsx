import { Link } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { useCareUpdates } from "@/lib/useCareUpdates";

export default function UpdateBell() {
  const { items } = useCareUpdates();
  const count = items.length;

  return (
    <Link
      to="/updates"
      aria-label={count ? `${count} new care updates` : "Care updates"}
      className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
        count
          ? "border-primary/40 bg-primary/10 text-primary"
          : "border-border text-muted-foreground hover:bg-secondary"
      }`}
    >
      <Bell className="h-4 w-4" />
      {count ? (
        <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-primary-foreground">
          {count > 9 ? "9+" : count}
        </span>
      ) : null}
    </Link>
  );
}