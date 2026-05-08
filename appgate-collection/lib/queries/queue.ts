import { prisma } from "@/lib/db";
import type { AccountStatus, Priority, AgingBucket } from "@/lib/types";
import { bucketForDays } from "@/lib/aging";

export interface QueueRow {
  currency: string;
  overdueArLocal: number | null;
  id: string;
  name: string;
  entityCode: string | null;
  entityName: string | null;
  status: AccountStatus;
  priority: Priority;
  financeRep: string | null;
  totalAr: number;
  overdueAr: number;
  oldestDays: number;
  oldestBucket: AgingBucket;
  openInvoices: number;
  riskScore: number; // 0-100, higher = more urgent
  einvoicePlatform: string | null;
  requiresPo: boolean;
  pendingPoCount: number;
}

// Statuses that should NOT appear in the active collector queue.
const EXCLUDED_STATUSES = ["Written Off", "Legal"] as const;

/**
 * Returns the prioritized collector work queue.
 * Ordering = riskScore desc. Risk is a simple weighted blend of
 * priority bucket, days overdue, and balance — good enough for a stub
 * until we plug in the AI prediction model.
 */
export async function getQueue(opts: { rep?: string; limit?: number } = {}): Promise<QueueRow[]> {
  const { rep, limit = 100 } = opts;

  const accounts = await prisma.account.findMany({
    where: {
      overdueAr: { gt: 0 },
      status: { notIn: [...EXCLUDED_STATUSES] },
      ...(rep ? { financeRep: rep } : {}),
    },
    include: {
      billingEntity: true,
      invoices: {
        where: { status: { not: "Paid" } },
        orderBy: { dueDate: "asc" },
        include: { einvoiceTask: true },
      },

    },
  });

  const priorityWeight: Record<Priority, number> = {
    Critical: 40,
    High: 25,
    Medium: 10,
    Low: 0,
  };

  const rows: QueueRow[] = accounts.map((a) => {
    const oldestDays = a.invoices.reduce((max, inv) => Math.max(max, inv.agingDays ?? 0), 0);
    const openInvoices = a.invoices.length;
    const balanceScore = Math.min(30, Math.log10(Math.max(a.overdueAr, 1)) * 6);
    const ageScore = Math.min(30, oldestDays / 4);
    const pWeight = priorityWeight[(a.priority as Priority) ?? "Medium"] ?? 10;
    const riskScore = Math.round(pWeight + ageScore + balanceScore);

    const pendingPoCount = a.requiresPo ? a.invoices.filter((inv) => inv.einvoiceTask && !inv.einvoiceTask.poNumber).length : 0;
    const currency = a.billingEntity?.baseCurrency ?? "USD";
    const overdueArLocal = currency === "USD"
      ? null
      : a.invoices.reduce((sum, inv) => {
          if (inv.status === "Paid") return sum;
          const due = inv.dueDate ? new Date(inv.dueDate) : null;
          const isOverdue = due ? due.getTime() < Date.now() : false;
          if (!isOverdue) return sum;
          const amt = Number(inv.amount ?? 0);
          const bal = Number(inv.balance ?? 0);
          const amtLocal = Number(inv.amountLocal ?? 0);
          if (amt <= 0) return sum + amtLocal;
          return sum + amtLocal * (bal / amt);
        }, 0);
    return {
      id: a.id,
      name: a.name,
      currency,
      overdueArLocal,
      entityCode: a.billingEntity?.code ?? null,
      entityName: a.billingEntity?.name ?? null,
      status: a.status as AccountStatus,
      priority: (a.priority as Priority) ?? "Medium",
      financeRep: a.financeRep,
      totalAr: a.totalAr,
      overdueAr: a.overdueAr,
      oldestDays,
      oldestBucket: bucketForDays(oldestDays),
      openInvoices,
      riskScore,
      einvoicePlatform: a.einvoicePlatform,
      requiresPo: a.requiresPo,
      pendingPoCount,
    };
  });

  rows.sort((a, b) => b.riskScore - a.riskScore);
  return rows.slice(0, limit);
}
