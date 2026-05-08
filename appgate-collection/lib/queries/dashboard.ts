import { prisma } from "@/lib/db";
import {

  AGING_BUCKETS,
  BUCKET_COLORS,
  bucketForDays,
  daysOverdue,
} from "@/lib/aging";

const CS_REPS = ["Maya Fischer","Jordan Lee","Priya Shah","Tomás Rivera","Nia Coleman"];
const SALES_REPS = ["Ravi Kapoor","Sofia Mendes","Ethan Wright","Lina Park","Marcus Hale","Aisha Khan"];
function hashString(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) { h = ((h << 5) - h) + s.charCodeAt(i); h |= 0; } return h; }
import type {
  AgingBucketRow,
  KpiSummary,
  RepWithCounts,
  TopOverdueAccountRow,
  AccountStatus,
  Priority,
} from "@/lib/types";

export async function getKpis(): Promise<KpiSummary> {
  const now = new Date();
  const accountsAgg = await prisma.account.aggregate({
    _sum: { totalAr: true, overdueAr: true },
  });
  const totalAr = accountsAgg._sum.totalAr ?? 0;
  const overdueAr = accountsAgg._sum.overdueAr ?? 0;
  const overduePercent = totalAr > 0 ? (overdueAr / totalAr) * 100 : 0;

  const cutoff = new Date(now.getTime() - 31 * 24 * 60 * 60 * 1000);
  const invoices31Plus = await prisma.invoice.count({
    where: { dueDate: { lt: cutoff }, status: { not: "Paid" } },
  });

  // TODO(unapplied-payments): Add Payment model to Prisma schema and source from there.
  const unappliedPayments = 0;

  return { totalAr, overdueAr, overduePercent, invoices31Plus, unappliedPayments };
}

export async function getAgingSummary(): Promise<AgingBucketRow[]> {
  const invoices = await prisma.invoice.findMany({
    where: { status: { not: "Paid" } },
    select: { balance: true, dueDate: true },
  });

  const totals = new Map<string, { amount: number; count: number }>();
  for (const b of AGING_BUCKETS) totals.set(b, { amount: 0, count: 0 });

  let grandTotal = 0;
  for (const inv of invoices) {
    const days = daysOverdue(inv.dueDate);
    const bucket = bucketForDays(days);
    const row = totals.get(bucket)!;
    row.amount += inv.balance;
    row.count += 1;
    grandTotal += inv.balance;
  }

  return AGING_BUCKETS.map((bucket) => {
    const row = totals.get(bucket)!;
    return {
      bucket,
      amount: row.amount,
      count: row.count,
      percent: grandTotal > 0 ? (row.amount / grandTotal) * 100 : 0,
      color: BUCKET_COLORS[bucket],
    };
  });
}

export async function getTopOverdueAccounts(limit = 10): Promise<TopOverdueAccountRow[]> {
  const accounts = await prisma.account.findMany({
    where: { overdueAr: { gt: 0 } },
    orderBy: { overdueAr: "desc" },
    take: limit,
    include: {
      billingEntity: true,
      invoices: {
        where: { status: { not: "Paid" } },
        select: { dueDate: true, status: true, amount: true, balance: true, amountLocal: true, currency: true },
      },
    },
  });

  return accounts.map((a) => {
    const oldestDays = a.invoices.reduce((max, inv) => {
      const d = daysOverdue(inv.dueDate);
      return d > max ? d : max;
    }, 0);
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
      entityName: a.billingEntity?.name ?? null,
      currency,
      overdueAr: a.overdueAr,
      overdueArLocal,
      totalAr: a.totalAr,
      status: a.status as AccountStatus,
      priority: a.priority as Priority,
      financeRep: a.financeRep,
      csRep: CS_REPS[Math.abs(hashString(a.id ?? a.name)) % CS_REPS.length],
      salesRep: SALES_REPS[Math.abs(hashString((a.id ?? a.name) + "sales")) % SALES_REPS.length],
      oldestDays,
    };
  });
}

export async function getRepsWithOverdueCounts(): Promise<RepWithCounts[]> {
  const reps = await prisma.user.findMany({
    where: { role: "finance_rep" },
    orderBy: { name: "asc" },
  });
  const counts = await prisma.account.groupBy({
    by: ["financeRep"],
    where: { overdueAr: { gt: 0 } },
    _count: { _all: true },
  });
  const map = new Map<string, number>();
  for (const c of counts) {
    if (c.financeRep) map.set(c.financeRep, c._count._all);
  }
  return reps.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    overdueAccounts: map.get(r.name) ?? map.get(r.email) ?? 0,
  }));
}

export async function getLastSync(): Promise<Date | null> {
  const last = await prisma.activity.findFirst({
    where: { type: "sync" },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });
  return last?.createdAt ?? null;
}
