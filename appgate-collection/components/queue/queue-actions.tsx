"use client";

import { useEffect, useState } from "react";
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

function slug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export function QueueActions({ accountId, accountName }: Props) {
  const [busy, setBusy] = useState<ActionKey | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  function notify(msg: string) {
    setToast(msg);
  }

  async function handle(key: ActionKey) {
    setBusy(key);
    try {
      const contactEmail = `ap@${slug(accountName)}.example.com`;
      switch (key) {
        case "email": {
          const subject = encodeURIComponent(`Past due balance — ${accountName}`);
          const body = encodeURIComponent(`Hi,

Following up on the past due invoices for ${accountName}.

Thanks,`);
          window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
          notify(`Opening email to ${contactEmail}`);
          break;
        }
        case "call": {
          window.location.href = `tel:+15555550100`;
          notify(`Calling ${accountName}…`);
          break;
        }
        case "promise": {
          const date = window.prompt(`Promise to pay date for ${accountName} (YYYY-MM-DD)?`);
          if (date) {
            console.log(`[queue] promise account=${accountId} date=${date}`);
            notify(`Promise recorded for ${date}`);
          }
          break;
        }
        case "dispute": {
          const reason = window.prompt(`Dispute reason for ${accountName}?`);
          if (reason) {
            console.log(`[queue] dispute account=${accountId} reason=${reason}`);
            notify(`Dispute opened`);
          }
          break;
        }
        case "snooze": {
          console.log(`[queue] snooze account=${accountId}`);
          notify(`Snoozed for 3 days`);
          break;
        }
        case "legal": {
          if (window.confirm(`Escalate ${accountName} to legal?`)) {
            console.log(`[queue] legal account=${accountId}`);
            notify(`Sent to legal team`);
          }
          break;
        }
      }
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="relative flex items-center justify-end gap-1">
      {ACTIONS.map(({ key, label, icon: Icon, className }) => (
        <Button
          key={key}
          variant="ghost"
          size="icon"
          title={label}
          aria-label={label}
          disabled={busy !== null}
          onClick={(e) => {
            e.stopPropagation();
            handle(key);
          }}
          className={`h-8 w-8 ${className ?? ""} ${busy === key ? "animate-pulse" : ""}`}
        >
          <Icon className="h-4 w-4" />
        </Button>
      ))}
      {toast ? (
        <span className="absolute right-0 top-full z-10 mt-1 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-[11px] font-medium text-white shadow-lg">
          {toast}
        </span>
      ) : null}
    </div>
  );
}
