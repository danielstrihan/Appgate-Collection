import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/shell/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DisputesTable, type DisputeRow } from "@/components/disputes/disputes-table";

export const dynamic = "force-dynamic";

const SAMPLE: Omit<DisputeRow, "accountId" | "accountName">[] = [
  { id: "d1", reason: "Pricing discrepancy", owner: "Priya Shah (CS)", targetIso: "2026-05-15", targetSort: 20260515, amount: 47300, status: "Investigating", ageDays: 21 },
  { id: "d2", reason: "Shipment short / missing", owner: "Maya Fischer (CS)", targetIso: "2026-05-08", targetSort: 20260508, amount: 16100, status: "Awaiting Customer", ageDays: 18 },
  { id: "d3", reason: "Contract / PO mismatch", owner: "Carlos Mendez (Finance)", targetIso: "2026-05-22", targetSort: 20260522, amount: 31200, status: "Open", ageDays: 6 },
  { id: "d4", reason: "Duplicate invoice", owner: "Brooke Patel (Finance)", targetIso: "2026-05-03", targetSort: 20260503, amount: 4850, status: "Resolved", ageDays: 14 },
  { id: "d5", reason: "Product quality", owner: "Tom\u00e1s Rivera (CS)", targetIso: "2026-06-10", targetSort: 20260610, amount: 22400, status: "Investigating", ageDays: 45 },
  { id: "d6", reason: "Pricing discrepancy", owner: "Avery Chen (Finance)", targetIso: "2026-04-30", targetSort: 20260430, amount: 9800, status: "Rejected", ageDays: 32 },
];

export default async function DisputesPage() {
  const accounts = await prisma.account.findMany({ orderBy: { overdueAr: "desc" }, take: 10 });
  const rows: DisputeRow[] = SAMPLE.map((d, i) => {
    const a = accounts[i % accounts.length];
    return { ...d, accountId: a?.id ?? "", accountName: a?.name ?? "Unknown" };
  });
  const open = rows.filter((r) => r.status === "Open" || r.status === "Investigating" || r.status === "Awaiting Customer").length;
  const totalDisputed = rows.filter((r) => r.status !== "Resolved" && r.status !== "Rejected").reduce((s, r) => s + r.amount, 0);
  const aging = rows.filter((r) => r.ageDays > 30 && r.status !== "Resolved" && r.status !== "Rejected").length;
  return (
    <div>
      <PageHeader title="Disputes" subtitle="Customer-raised disputes blocking collection" />
      <div className="p-8 space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card><CardHeader><CardTitle className="text-base">Open</CardTitle></CardHeader><CardContent><div className="text-3xl font-semibold text-slate-900">{open}</div><div className="text-sm text-slate-500">Active disputes</div></CardContent></Card>
          <Card><CardHeader><CardTitle className="text-base">Disputed AR</CardTitle></CardHeader><CardContent><div className="text-3xl font-semibold text-slate-900">${totalDisputed.toLocaleString()}</div><div className="text-sm text-slate-500">Locked from collection</div></CardContent></Card>
          <Card><CardHeader><CardTitle className="text-base">Aging &gt; 30d</CardTitle></CardHeader><CardContent><div className="text-3xl font-semibold text-rose-600">{aging}</div><div className="text-sm text-slate-500">Need escalation</div></CardContent></Card>
        </div>
        <DisputesTable rows={rows} />
      </div>
    </div>
  );
}
