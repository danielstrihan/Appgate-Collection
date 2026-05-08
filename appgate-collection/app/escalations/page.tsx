import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/shell/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EscalationsTable, type EscalationRow } from "@/components/escalations/escalations-table";

export const dynamic = "force-dynamic";

const SAMPLE: Omit<EscalationRow, "accountId" | "accountName">[] = [
  { id: "e1", escalatedTo: "Legal / outside counsel", severity: "Critical", reason: "No response after 3 reminders + demand letter; 191 days overdue", ageDays: 12, status: "In Progress" },
  { id: "e2", escalatedTo: "CFO", severity: "Critical", reason: "Customer requesting payment plan; needs CFO sign-off on terms", ageDays: 5, status: "Acknowledged" },
  { id: "e3", escalatedTo: "Controller", severity: "High", reason: "Dispute aging > 30d, blocking $47k collection", ageDays: 9, status: "Open" },
  { id: "e4", escalatedTo: "Collections Manager", severity: "High", reason: "Repeated broken promises (3 in 60 days)", ageDays: 3, status: "In Progress" },
  { id: "e5", escalatedTo: "Collections Manager", severity: "Medium", reason: "Service quality dispute requires CS + Finance alignment", ageDays: 6, status: "Open" },
];

export default async function EscalationsPage() {
  const accounts = await prisma.account.findMany({ orderBy: { overdueAr: "desc" }, take: 10, include: { billingEntity: true } });
  const rows: EscalationRow[] = SAMPLE.map((e, i) => {
    const a = accounts[i % accounts.length];
    return { ...e, accountId: a?.id ?? "", accountName: a?.name ?? "Unknown", entityName: a?.billingEntity?.name ?? null };
  });
  const open = rows.filter((r) => r.status !== "Resolved").length;
  const critical = rows.filter((r) => r.severity === "Critical" && r.status !== "Resolved").length;
  const stale = rows.filter((r) => r.ageDays > 7 && r.status !== "Resolved").length;
  return (
    <div>
      <PageHeader title="Escalations" subtitle="Accounts handed off to management, legal, or executive review" />
      <div className="p-8 space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card><CardHeader><CardTitle className="text-base">Open</CardTitle></CardHeader><CardContent><div className="text-3xl font-semibold text-slate-900">{open}</div><div className="text-sm text-slate-500">Across all severities</div></CardContent></Card>
          <Card><CardHeader><CardTitle className="text-base">Critical</CardTitle></CardHeader><CardContent><div className="text-3xl font-semibold text-rose-600">{critical}</div><div className="text-sm text-slate-500">Need exec attention</div></CardContent></Card>
          <Card><CardHeader><CardTitle className="text-base">Aging &gt; 7d</CardTitle></CardHeader><CardContent><div className="text-3xl font-semibold text-amber-600">{stale}</div><div className="text-sm text-slate-500">Stuck without movement</div></CardContent></Card>
        </div>
        <EscalationsTable rows={rows} />
      </div>
    </div>
  );
}
