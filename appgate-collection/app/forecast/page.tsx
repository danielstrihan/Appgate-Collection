import { PageHeader, todayLabel } from '@/components/shell/page-header';
import { getOpenInvoicesForForecast } from '@/lib/queries/forecast';
import { forecastInflows, rollupMonthly, totalScenario } from '@/lib/forecast';
import Link from 'next/link';
import { TrendingUp, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react';
import WeeklyChart from "@/components/forecast/WeeklyChart";

export const dynamic = 'force-dynamic';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

export default async function ForecastPage() {
  const invoices = await getOpenInvoicesForForecast();
  const today = new Date();
  const buckets = forecastInflows(invoices, today, 13);
  const monthly = rollupMonthly(buckets);
  const totals = {
    best: totalScenario(buckets, 'best'),
    likely: totalScenario(buckets, 'likely'),
    worst: totalScenario(buckets, 'worst'),
  };
  const totalOpen = invoices.reduce((s, i) => s + i.amount, 0);
  const max = Math.max(...buckets.map((b) => b.best), 1);

  // top 10 customers by likely contribution
  const byCustomer = new Map<string, { name: string; likely: number; best: number; worst: number; accountId: string }>();
  for (const b of buckets) {
    for (const inv of b.invoices) {
      const wL = b.likely === 0 ? 0 : (inv.amount * inv.weight);
      const wB = inv.amount * (inv.weightBest ?? inv.weight);
      const wW = inv.amount * (inv.weightWorst ?? inv.weight);
      const key = inv.accountName;
      const cur = byCustomer.get(key) ?? { name: inv.accountName, likely: 0, best: 0, worst: 0, accountId: invoices.find((x) => x.accountName === inv.accountName)?.accountId ?? '' };
      cur.likely += wL;
      cur.best += wB;
      cur.worst += wW;
      byCustomer.set(key, cur);
    }
  }
  const topCustomers = Array.from(byCustomer.values()).sort((a, b) => b.likely - a.likely).slice(0, 10);

  return (
    <div className="p-8">
        <PageHeader title="13-Week Cash Inflow Forecast" subtitle={todayLabel()} />

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Total open AR</div>
            <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{fmt(totalOpen)}</div>
            <div className="mt-1 text-xs text-slate-500">{invoices.length} open invoices</div>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" /> Best case (13w)
            </div>
            <div className="mt-2 text-2xl font-semibold tracking-tight text-emerald-900">{fmt(totals.best)}</div>
            <div className="mt-1 text-xs text-emerald-700/70">{((totals.best / Math.max(totalOpen, 1)) * 100).toFixed(0)}% of open AR</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
              <TrendingUp className="h-3.5 w-3.5" /> Likely (13w)
            </div>
            <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{fmt(totals.likely)}</div>
            <div className="mt-1 text-xs text-slate-500">Status-weighted projection</div>
          </div>
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-rose-700">
          <AlertTriangle className="h-3.5 w-3.5" /> Worst Case (13W)
        </div>
        <div className="mt-2 text-2xl font-semibold tracking-tight text-rose-900">{fmt(totals.worst)}</div>
        <div className="mt-1 text-xs text-rose-700">{((totals.worst / Math.max(totalOpen, 1)) * 100).toFixed(0)}% of open AR</div>
      </div>
        </div>

        <WeeklyChart buckets={buckets} max={max} />

        <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-1">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">Monthly rollup</h2>
            <p className="mt-1 text-sm text-slate-500">Aggregated from weekly buckets.</p>
            <table className="mt-4 w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="pb-2">Month</th>
                  <th className="pb-2 text-right">Best</th>
                  <th className="pb-2 text-right">Likely</th>
                  <th className="pb-2 text-right">Worst</th>
                </tr>
              </thead>
              <tbody>
                {monthly.map((m) => (
                  <tr key={m.month} className="border-t border-slate-100">
                    <td className="py-2 font-medium"><Link href={`/forecast/month/${m.month.toLowerCase().replace(" ","-")}`} className="text-slate-700 hover:text-sky-700 hover:underline">{m.month}</Link></td>
                    <td className="py-2 text-right tabular-nums text-emerald-700">{fmt(m.best)}</td>
                    <td className="py-2 text-right font-semibold tabular-nums text-slate-900">{fmt(m.likely)}</td>
                    <td className="py-2 text-right tabular-nums text-rose-700">{fmt(m.worst)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">Top 10 customers driving forecast</h2>
            <p className="mt-1 text-sm text-slate-500">Likely-scenario contribution over the 13-week horizon.</p>
            <table className="mt-4 w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="pb-2">Customer</th>
                  <th className="pb-2 text-right">Best</th>
            <th className="pb-2 text-right">Likely</th>
            <th className="pb-2 text-right">Worst</th>
                </tr>
              </thead>
              <tbody>
                {topCustomers.map((c) => (
                  <tr key={c.name} className="border-t border-slate-100">
                    <td className="py-2 font-medium">
                {c.accountId ? (
                  <Link href={`/accounts/${c.accountId}`} className="text-slate-900 hover:text-emerald-700 hover:underline">
                    {c.name}
                  </Link>
                ) : (
                  <span className="text-slate-700">{c.name}</span>
                )}
              </td>
              <td className="py-2 text-right tabular-nums text-emerald-700">{fmt(c.best)}</td>
            <td className="py-2 text-right font-semibold tabular-nums text-slate-900">{fmt(c.likely)}</td>
            <td className="py-2 text-right tabular-nums text-rose-700">{fmt(c.worst)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-8 rounded-xl border border-slate-200 bg-amber-50/50 p-6">
          <h3 className="text-sm font-semibold text-amber-900">How this forecast is calculated</h3>
          <p className="mt-2 text-sm text-amber-800">
            Each open invoice is bucketed into an expected pay-week based on its due date plus a behavioural slip
            derived from account status (Current = on time, Promise to Pay = +7d, Overdue = +14d, On Hold = +30d,
            In Dispute = +45d, Legal = +90d). Each bucket is then weighted by status-specific collection probabilities
            to produce three scenarios: <strong>Best</strong> (optimistic), <strong>Likely</strong> (base case), and <strong>Worst</strong> (pessimistic).
          </p>
        </section>
      </div>
  );
}
