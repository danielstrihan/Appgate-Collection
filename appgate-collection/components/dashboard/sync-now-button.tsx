"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

function relativeTime(date: Date | null): string {
  if (!date) return "never";
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function SyncNowButton({ lastSyncedAt }: { lastSyncedAt: Date | null }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  async function handleSync() {
    setError(null);
    try {
      const res = await fetch("/api/sync", { method: "POST" });
      if (!res.ok && res.status !== 501) {
        setError(`Sync failed (${res.status})`);
        return;
      }
      startTransition(() => router.refresh());
    } catch (e) {
      setError("Network error");
    }
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-slate-500">
        Last synced: <span className="font-medium text-slate-700">{relativeTime(lastSyncedAt)}</span>
      </span>
      <Button onClick={handleSync} disabled={pending} size="sm">
        <RefreshCw className={`h-3.5 w-3.5 ${pending ? "animate-spin" : ""}`} />
        {pending ? "Syncing\u2026" : "Sync Now"}
      </Button>
      {error ? <span className="text-xs text-red-600">{error}</span> : null}
    </div>
  );
}
