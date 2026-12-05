import { Link, useLocation } from "@tanstack/react-router";
import { Home, Mic, ClipboardList, UserRound, Lock, MonitorPlay, CalendarDays, FileText } from "lucide-react";
import UpdateBell from "@/components/updates/UpdateBell";

const LINKS = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/device", label: "Talk", icon: Mic },
  { to: "/caregiver", label: "Caregiver", icon: Lock },
  { to: "/plan", label: "Care plan", icon: ClipboardList },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/report", label: "Report", icon: FileText },
  { to: "/devices", label: "Devices", icon: MonitorPlay },
  { to: "/profile", label: "Profile", icon: UserRound },
];

export default function AppNav() {
  const { pathname } = useLocation();

  return (
    <div className="flex items-center gap-2">
      <nav className="flex flex-1 gap-1.5 overflow-x-auto">
      {LINKS.map(({ to, label, icon: Icon }) => {
        const active = pathname === to;
        return (
          <Link
            key={to}
            to={to}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
              active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        );
      })}
      </nav>
      <UpdateBell />
    </div>
  );
}