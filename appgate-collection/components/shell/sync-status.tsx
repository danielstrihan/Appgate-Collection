import { getLastSync } from "@/lib/queries/dashboard";
import { SyncNowButton } from "@/components/dashboard/sync-now-button";

function relativeTime(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const m = Math.round(diffMs / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return `${d}d ago`;
}

export async function SyncStatus() {
  const lastSync = await getLastSync();
  return (
    <>
      <span className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        {lastSync ? `Synced ${relativeTime(lastSync)}` : "Never synced"}
      </span>
      <SyncNowButton />
    </>
  );
}
