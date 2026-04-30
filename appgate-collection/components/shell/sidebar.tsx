import Link from "next/link";
import { LayoutDashboard, ListChecks, Users, Mail, Settings, ShieldCheck, LogOut, Handshake, AlertCircle, ArrowUpRight, TrendingUp, BookOpen } from "lucide-react";
import { getRepsWithOverdueCounts } from "@/lib/queries/dashboard";
import { WorkQueueNav } from "./work-queue-nav";
import { getCurrentRep } from "@/lib/auth-stub";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/forecast", label: "Forecast", icon: TrendingUp },
  { href: "/dunning", label: "Dunning", icon: BookOpen },
  { href: "/queue", label: "Work Queue", icon: ListChecks },
  { href: "/accounts", label: "All Accounts", icon: Users },
  { href: "/email-log", label: "Email Log", icon: Mail },
  { href: "/promises", label: "Promises", icon: Handshake },
  { href: "/disputes", label: "Disputes", icon: AlertCircle },
  { href: "/escalations", label: "Escalations", icon: ArrowUpRight },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/admin", label: "Admin", icon: ShieldCheck },
];

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export async function Sidebar() {
  const [reps, currentRep] = await Promise.all([
    getRepsWithOverdueCounts(),
    getCurrentRep(),
  ]);

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col bg-[#0f172a] text-slate-200">
      {/* Brand */}
      <div className="flex items-center gap-2 px-5 py-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-orange-500 text-sm font-bold text-white">
          A
        </div>
        <span className="text-base font-semibold tracking-tight text-white">
          Appgate Collection
        </span>
      </div>

      {/* Primary nav */}
      <nav className="px-3">
        <ul className="space-y-0.5">
          {NAV.map(({ href, label, icon: Icon }) => {
              if (href === "/queue") {
                return <WorkQueueNav key={href} reps={reps} />;
              }
              return (
                <li key={href}>
                  <Link
                    href={href}
                    className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white aria-[current=page]:bg-orange-500 aria-[current=page]:text-white"
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                </li>
              );
            })}
        </ul>
      </nav>


      {/* Footer / current user */}
      <div className="flex items-center gap-3 border-t border-white/5 px-4 py-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-700 text-xs font-semibold text-white">
          {currentRep ? initials(currentRep.name) : "?"}
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium text-white">
            {currentRep?.name ?? "Signed out"}
          </div>
          <div className="truncate text-[11px] text-slate-500">Finance Rep</div>
        </div>
        <button className="rounded-md p-1.5 text-slate-400 hover:bg-white/5 hover:text-white" aria-label="Sign out" type="button">
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
