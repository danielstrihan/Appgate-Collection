// 13-week cash inflow forecast.
// Buckets open invoices into expected pay-week based on due date + behavioural slip
// per status, then weights by collection probability to produce Best/Likely/Worst
// scenarios. All pure functions — no I/O, easy to unit test.

import { addDays, startOfWeek, format } from 'date-fns';

export type ForecastInvoice = {
  id: string;
  accountId: string;
  accountName: string;
  amount: number;
  amountLocal: number | null;
  fxRateToUsd: number | null;
  currency: string;
  dueDate: Date;
  entityName: string | null;
  status: string; // 'Current' | 'Overdue' | 'Promise to Pay' | 'In Dispute' | 'Legal' | 'On Hold' | etc.
  csRep?: string | null;
  financeRep?: string | null;
};

export type ForecastScenario = 'best' | 'likely' | 'worst';

export type WeekBucket = {
  weekStart: Date;
  weekEnd: Date;
  weekNumber: string;
  weekStartLabel: string;
  weekEndLabel: string;
  weekLabel: string; // e.g. 'W19 • May 4 – May 10'
  monthLabel: string; // e.g. 'May 2026'
  best: number;
  likely: number;
  worst: number;
  invoices: Array<{ invoiceId: string; accountName: string; entityName: string | null; amount: number; amountLocal: number | null; currency: string; weight: number; weightBest?: number; weightWorst?: number; status: string }>;
};

/** Behavioural model: how many days late do we expect this status to actually pay? */
export function expectedSlipDays(status: string): number {
  const s = status.toLowerCase();
  if (s === 'current') return 0;
  if (s.includes('promise')) return 7;
  if (s === 'overdue') return 14;
  if (s.includes('hold')) return 30;
  if (s.includes('dispute')) return 45;
  if (s.includes('legal')) return 90;
  return 14;
}

/** Probability of collection by scenario. Worst = pessimistic, Best = optimistic. */
export function collectionWeights(status: string): { best: number; likely: number; worst: number } {
  const s = status.toLowerCase();
  if (s === 'current') return { best: 1.0, likely: 0.97, worst: 0.92 };
  if (s.includes('promise')) return { best: 0.95, likely: 0.85, worst: 0.6 };
  if (s === 'overdue') return { best: 0.9, likely: 0.78, worst: 0.55 };
  if (s.includes('hold')) return { best: 0.7, likely: 0.55, worst: 0.3 };
  if (s.includes('dispute')) return { best: 0.6, likely: 0.4, worst: 0.15 };
  if (s.includes('legal')) return { best: 0.4, likely: 0.2, worst: 0.05 };
  return { best: 0.85, likely: 0.7, worst: 0.5 };
}

/** Compute expected pay-date for an invoice. */
export function expectedPayDate(inv: ForecastInvoice, today: Date): Date {
  const slip = expectedSlipDays(inv.status);
  const baseline = inv.dueDate < today ? today : inv.dueDate;
  return addDays(baseline, slip);
}

/** Build 13 weekly buckets starting from this Monday. */
export function buildWeeklyBuckets(today: Date, weeks = 13): WeekBucket[] {
  const start = startOfWeek(today, { weekStartsOn: 1 });
  const buckets: WeekBucket[] = [];
  for (let i = 0; i < weeks; i++) {
    const ws = addDays(start, i * 7);
    const we = addDays(ws, 6);
    const startLabel = format(ws, 'MMM d');
    const endLabel = format(ws, 'MMM') === format(we, 'MMM') ? format(we, 'd') : format(we, 'MMM d');
    buckets.push({
      weekStart: ws,
      weekEnd: we,
      weekNumber: format(ws, 'II'),
      weekStartLabel: startLabel,
      weekEndLabel: format(we, 'MMM d'),
      weekLabel: `W${format(ws, 'II')} • ${startLabel} – ${endLabel}`,
      monthLabel: format(ws, 'MMM yyyy'),
      best: 0,
      likely: 0,
      worst: 0,
      invoices: [],
    });
  }
  return buckets;
}

export function forecastInflows(
  invoices: ForecastInvoice[],
  today: Date,
  weeks = 13,
): WeekBucket[] {
  const buckets = buildWeeklyBuckets(today, weeks);
  const lastWeekEnd = addDays(buckets[buckets.length - 1].weekStart, 6);

  for (const inv of invoices) {
    const payDate = expectedPayDate(inv, today);
    if (payDate > lastWeekEnd) continue; // outside horizon
    const idx = buckets.findIndex((b, i) => {
      const next = i + 1 < buckets.length ? buckets[i + 1].weekStart : addDays(b.weekStart, 7);
      return payDate >= b.weekStart && payDate < next;
    });
    if (idx < 0) continue;
    const w = collectionWeights(inv.status);
    buckets[idx].best += inv.amount * w.best;
    buckets[idx].likely += inv.amount * w.likely;
    buckets[idx].worst += inv.amount * w.worst;
    buckets[idx].invoices.push({
      invoiceId: inv.id,
      accountName: inv.accountName,
      amount: inv.amount,
      entityName: inv.entityName ?? null,
      amountLocal: inv.amountLocal ?? null,
      currency: inv.currency,
      weight: w.likely,
      weightBest: w.best,
      weightWorst: w.worst,
      status: inv.status,
    });
  }
  return buckets;
}

/** Roll weekly buckets up to month totals. */
export function rollupMonthly(buckets: WeekBucket[]): Array<{ month: string; best: number; likely: number; worst: number }> {
  const map = new Map<string, { month: string; best: number; likely: number; worst: number }>();
  for (const b of buckets) {
    const cur = map.get(b.monthLabel) ?? { month: b.monthLabel, best: 0, likely: 0, worst: 0 };
    cur.best += b.best;
    cur.likely += b.likely;
    cur.worst += b.worst;
    map.set(b.monthLabel, cur);
  }
  return Array.from(map.values());
}

export function totalScenario(buckets: WeekBucket[], scenario: ForecastScenario): number {
  return buckets.reduce((sum, b) => sum + b[scenario], 0);
}
