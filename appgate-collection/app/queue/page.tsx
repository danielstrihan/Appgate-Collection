import Link from "next/link";
import { getQueue } from "@/lib/queries/queue";
import { getCurrentRep } from "@/lib/auth-stub";
import { QueueTable } from "@/components/queue/queue-table";
import { PageHeader, todayLabel } from "@/components/shell/page-header";
import { SyncStatus } from "@/components/shell/sync-status";

export const dynamic = "force-dynamic";

type SearchParams = { scope?: string; rep?: string };

export default async function QueuePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { scope, rep: repParam } = await searchParams;
  const currentRep = await getCurrentRep();
  const showAll = scope === "all" || (!currentRep && !repParam);
  const filterRep = repParam ?? (showAll ? undefined : currentRep?.name);
  const rep = repParam ? { name: repParam } : currentRep;

  const rows = await getQueue({
    rep: filterRep,
    limit: 200,
  });

  const totalOverdue = rows.reduce((sum, r) => sum + r.overdueAr, 0);

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 p-8">
      <PageHeader
        title="Work Queue"
        subtitle={
          <span>
            {todayLabel()}
            <span className="mx-2 text-slate-300">•</span>
            {showAll
              ? `All overdue accounts • ${rows.length} in queue`
              : `${rep?.name}'s queue • ${rows.length} accounts • $${totalOverdue.toLocaleString()} overdue`}
          </span>
        }
        actions={
          <>
            <div className="inline-flex items-center gap-2">
            <div className="inline-flex rounded-md border border-slate-200 bg-white p-0.5 text-sm">
              <Link
                href="/queue"
                className={`rounded px-3 py-1 transition ${!showAll && !repParam ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"}`}
              >
                My Queue
              </Link>
              <Link
                href="/queue?scope=all"
                className={`rounded px-3 py-1 transition ${showAll && !repParam ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"}`}
              >
                All
              </Link>
            </div>
            {repParam ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                Filtered: {repParam}
                <Link href="/queue?scope=all" aria-label="Clear rep filter" className="rounded-full px-1 leading-none text-indigo-700 hover:bg-indigo-100">×</Link>
              </span>
            ) : null}
          </div>
            <SyncStatus />
          </>
        }
      />

      <QueueTable rows={rows} />
    </div>
  );
}
