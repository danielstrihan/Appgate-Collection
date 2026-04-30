"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, Calendar, AlertOctagon, ArrowUpRight, FileText, Pause } from "lucide-react";

const TABS = [
  { key: "reminder", label: "Send reminder", icon: Mail },
  { key: "promise", label: "Log promise", icon: Calendar },
  { key: "dispute", label: "Open dispute", icon: AlertOctagon },
  { key: "escalate", label: "Escalate", icon: ArrowUpRight },
  { key: "note", label: "Add note", icon: FileText },
  { key: "pause", label: "Pause dunning", icon: Pause },
] as const;

export function AccountActionNav({ accountId }: { accountId: string }) {
  const pathname = usePathname();
  const activeKey = TABS.find((t) => pathname?.endsWith(`/${t.key}`))?.key ?? "overview";
  return (
    <nav className="flex flex-wrap items-center gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
      <Link
        href={`/accounts/${accountId}`}
        className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium transition ${activeKey === "overview" ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
      >
        Overview
      </Link>
      <span className="mx-1 h-5 w-px bg-slate-200" aria-hidden />
      {TABS.map((t) => {
        const Icon = t.icon;
        const active = activeKey === t.key;
        return (
          <Link
            key={t.key}
            href={`/accounts/${accountId}/${t.key}`}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium transition ${active ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
          >
            <Icon className="h-3.5 w-3.5" />
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
