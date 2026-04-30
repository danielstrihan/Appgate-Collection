import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { RepWithCounts } from "@/lib/types";
import { Users } from "lucide-react";

export function RepSidebarList({ reps }: { reps: RepWithCounts[] }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 px-3 pb-2 pt-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
        <Users className="h-3.5 w-3.5" />
        Finance Reps
      </div>
      {reps.length === 0 ? (
        <div className="px-3 py-2 text-sm text-slate-500">No reps yet.</div>
      ) : (
        reps.map((rep) => (
          <button
            key={rep.id}
            type="button"
            className={cn(
              "flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm text-slate-200 transition-colors",
              "hover:bg-slate-800/70 hover:text-white",
            )}
          >
            <span className="truncate">{rep.name}</span>
            {rep.overdueAccounts > 0 ? (
              <Badge variant="danger" className="ml-2 shrink-0">
                {rep.overdueAccounts}
              </Badge>
            ) : (
              <Badge variant="muted" className="ml-2 shrink-0">
                0
              </Badge>
            )}
          </button>
        ))
      )}
    </div>
  );
}
