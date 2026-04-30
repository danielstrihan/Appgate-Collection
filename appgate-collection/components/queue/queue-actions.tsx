"use client";

import { useState } from "react";
import { Mail, Phone, HandCoins, AlertTriangle, Clock, Scale } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  accountId: string;
  accountName: string;
}

type ActionKey = "email" | "call" | "promise" | "dispute" | "snooze" | "legal";

const ACTIONS: {
  key: ActionKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  className?: string;
}[] = [
  { key: "email", label: "Send dunning email", icon: Mail },
  { key: "call", label: "Log call / note", icon: Phone },
  { key: "promise", label: "Record promise to pay", icon: HandCoins },
  { key: "dispute", label: "Open dispute", icon: AlertTriangle, className: "text-amber-600" },
  { key: "snooze", label: "Snooze", icon: Clock },
  { key: "legal", label: "Escalate to legal", icon: Scale, className: "text-red-600" },
];

export function QueueActions({ accountId, accountName }: Props) {
  const [busy, setBusy] = useState<ActionKey | null>(null);

  async function handle(key: ActionKey) {
    setBusy(key);
    // TODO: replace with real server actions in lib/actions/queue.ts
    console.log(`[queue] action=${key} account=${accountId} (${accountName})`);
    await new Promise((r) => setTimeout(r, 300));
    setBusy(null);
  }

  return (
    <div className="flex items-center justify-end gap-1">
      {ACTIONS.map(({ key, label, icon: Icon, className }) => (
        <Button
          key={key}
          variant="ghost"
          size="icon"
          title={label}
          aria-label={label}
          disabled={busy !== null}
          onClick={() => handle(key)}
          className={`h-8 w-8 ${className ?? ""} ${busy === key ? "animate-pulse" : ""}`}
        >
          <Icon className="h-4 w-4" />
        </Button>
      ))}
    </div>
  );
}
