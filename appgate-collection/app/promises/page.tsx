import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/shell/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PromisesTable, type PromiseRow } from "@/components/promises/promises-table";

export const dynamic = "force-dynamic";

const SAMPLE_PROMISES: Omit<PromiseRow, "accountId" | "accountName">[] = [
  { id: "p1", amount: 29700, promiseDateIso: "2026-05-08", promiseDateSort: 20260508, method: "ACH transfer", status: "Active", owner: "Brooke Patel", pauseDunning: true },
  { id: "p2", amount: 20430, promiseDateIso: "2026-05-12", promiseDateSort: 20260512, method: "Wire", status: "At Risk", owner: "Avery Chen", pauseDunning: true },
  { id: "p3", amount: 41000, promiseDateIso: "2026-05-04", promiseDateSort: 20260504, method: "Check", status: "At Risk", owner: "Dana Okafor", pauseDunning: true },
  { id: "p4", amount: 15300, promiseDateIso: "2026-05-15", promiseDateSort: 20260515, method: "ACH transfer", status: "Active", owner: "Brooke Patel", pauseDunning: true },
  { id: "p5", amount: 80150, promiseDateIso: "2026-04-25", promiseDateSort: 20260425, method: "Wire", status: "Broken", owner: "Avery Chen", pauseDunning: false },
  { id: "p6", amount: 9800, promiseDateIso: "2026-04-22", promiseDateSort: 20260422, method: "ACH transfer", status: "Kept", owner: "Carlos Mendez", pauseDunning: false },
  { id: "p7", amount: 22150, promiseDateIso: "2026-05-20", promiseDateSort: 20260520, method: "Credit card", status: "Active", owner: "Elliot Park", pauseDunning: true },
];

export default async function PromisesPage() {
  const accounts = await prisma.account.findMany({ orderBy: { overdueAr: "desc" }, take: 10, include: { billingEntity: true } });
  const rows: PromiseRow[] = SAMPLE_PROMISES.map((p, i) => {
    const a = accounts[i % accounts.length];
    const cur = a?.billingEntity?.baseCurrency ?? "USD";
    const fx = (a as any)?.billingEntity?.usdToBase ?? null;
    const amountLocal = cur !== "USD" && typeof fx === "number" && fx > 0 ? Math.round(p.amount * fx) : null;
    return { ...p, accountId: a?.id ?? "", accountName: a?.name ?? "Unknown", entityName: a?.billingEntity?.name ?? null, currency: cur, amountLocal };
  });

  const totalCommitted = rows.reduce((s, r) => s + r.amount, 0);
  const dueThisWeek = rows.filter((r) => r.promiseDateSort >= 20260427 && r.promiseDateSort <= 20260503).length;
  const broken = rows.filter((r) => r.status === "Broken").length;

  return (
    <div>
      <PageHeader title="Promises to Pay" subtitle="Active commitments, broken promises, and historical follow-through" />
      <div className="p-8 space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card><CardHeader><CardTitle className="text-base">Active</CardTitle></CardHeader><CardContent><div className="text-3xl font-semibold text-slate-900">{rows.filter((r) => r.status === "Active" || r.status === "At Risk").length}</div><div className="text-sm text-slate-500">${totalCommitted.toLocaleString()} expected</div></CardContent></Card>
          <Card><CardHeader><CardTitle className="text-base">Due this week</CardTitle></CardHeader><CardContent><div className="text-3xl font-semibold text-slate-900">{dueThisWeek}</div><div className="text-sm text-slate-500">Promises landing W18</div></CardContent></Card>
          <Card><CardHeader><CardTitle className="text-base">Broken</CardTitle></CardHeader><CardContent><div className="text-3xl font-semibold text-rose-600">{broken}</div><div className="text-sm text-slate-500">Need follow-up</div></CardContent></Card>
        </div>
        <PromisesTable rows={rows} />
      </div>
    </div>
  );
}
