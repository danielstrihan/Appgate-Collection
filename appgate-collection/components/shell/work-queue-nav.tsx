"use client";

import { useState } from "react";
import Link from "next/link";
import { ListChecks, ChevronDown, ChevronRight } from "lucide-react";

interface Rep {
  id: string;
  name: string;
  overdueAccounts: number;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function WorkQueueNav({ reps }: { reps: Rep[] }) {
  const [open, setOpen] = useState(true);

  return (
    <li>
      <div className="flex items-center group">
        <button
          type="button"
          aria-label={open ? "Collapse reps" : "Expand reps"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="flex h-7 w-5 items-center justify-center rounded-md text-slate-400 hover:text-white hover:bg-white/5"
        >
          {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        </button>
        <Link
          href="/queue"
          className="flex flex-1 items-center gap-3 rounded-md px-2 py-2 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white aria-[current=page]:bg-orange-500 aria-[current=page]:text-white"
        >
          <ListChecks className="h-4 w-4" />
          Work Queue
        </Link>
      </div>
      {open && reps.length > 0 ? (
        <ul className="mt-1 ml-4 space-y-0.5 border-l border-white/10 pl-3">
          {reps.map((r) => {
            const overdue = r.overdueAccounts;
            return (
              <li key={r.id}>
                <Link
                  href={`/queue?rep=${encodeURIComponent(r.name)}`}
                  className="flex items-center gap-2 rounded-md px-2 py-1 text-[13px] text-slate-400 transition hover:bg-white/5 hover:text-white"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-slate-700 text-[10px] font-semibold text-slate-200">
                    {initials(r.name)}
                  </span>
                  <span className="flex-1 truncate">{r.name.split(" ")[0]}</span>
                  {overdue > 0 ? (
                    <span className="rounded-md bg-orange-500/90 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      {overdue}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : null}
    </li>
  );
}
