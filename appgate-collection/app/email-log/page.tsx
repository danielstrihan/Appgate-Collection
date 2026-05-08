import { PageHeader } from "@/components/shell/page-header";
import { EmailLogTable, type EmailLogRow } from "@/components/email-log/email-log-table";
import { prisma } from "@/lib/db";

function relativeOrDate(d: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 60) return diffMin <= 1 ? "Just now" : `${diffMin} min ago`;
  const diffH = Math.floor(diffMin / 60);
  if (now.toDateString() === d.toDateString()) return `Today ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  const yesterday = new Date(now); yesterday.setDate(yesterday.getDate() - 1);
  if (yesterday.toDateString() === d.toDateString()) return `Yesterday ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  if (diffH < 24 * 7) return `${Math.floor(diffH / 24)}d ago`;
  return d.toLocaleDateString();
}

export default async function Page() {
  const emails = await prisma.emailLog.findMany({
    include: { account: { include: { billingEntity: true } } },
    orderBy: { createdAt: "desc" },
    take: 500,
  });
  const rows: EmailLogRow[] = emails.map((e) => ({
    id: e.id,
    sentAt: relativeOrDate(e.createdAt),
    sentSort: e.createdAt.getTime(),
    subject: e.subject,
    to: e.sentTo,
    account: e.account?.name ?? "\u2014",
    entityName: e.account?.billingEntity?.name ?? null,
    kind: e.stageKey ? prettyStage(e.stageKey) : "Reminder",
    status: e.status,
  }));
  return (
    <div>
      <PageHeader title="Email Log" subtitle="All reminders, statements, and customer correspondence" />
      <div className="p-8">
        <EmailLogTable rows={rows} />
      </div>
    </div>
  );
}

function prettyStage(key: string): string {
  const m: Record<string, string> = {
    "reminder-1": "Reminder 1",
    "reminder-2": "Reminder 2",
    "reminder-3": "Reminder 3",
    "reminder-4": "Reminder 4",
    "reminder-5": "Reminder 5",
    "final-notice": "Final Notice",
    "formal-escalation": "Formal Escalation",
    "legal-demand": "Legal Demand",
    "termination": "Termination",
    "write-off-review": "Write-Off Review",
  };
  return m[key] ?? key;
}
