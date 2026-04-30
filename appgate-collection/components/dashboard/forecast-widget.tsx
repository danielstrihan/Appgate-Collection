import Link from 'next/link';
import { TrendingUp, ArrowRight } from 'lucide-react';
import { forecastInflows, totalScenario, type ForecastInvoice } from '@/lib/forecast';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

export function ForecastWidget({ invoices }: { invoices: ForecastInvoice[] }) {
  const today = new Date();
  const buckets = forecastInflows(invoices, today, 13);
  const next4 = buckets.slice(0, 4);
  const next4Likely = next4.reduce((s, b) => s + b.likely, 0);
  const next4Best = next4.reduce((s, b) => s + b.best, 0);
  const next4Worst = next4.reduce((s, b) => s + b.worst, 0);
  const total13 = totalScenario(buckets, 'likely');
  const max = Math.max(...buckets.map((b) => b.likely), 1);

  return (
    <Link
      href="/forecast"
      className="group block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
            <TrendingUp className="h-4 w-4 text-emerald-600" />
            13-Week Cash Inflow Forecast
          </div>
          <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{fmt(total13)}</div>
          <div className="mt-1 text-xs text-slate-500">Likely scenario • next 13 weeks</div>
        </div>
        <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-slate-700" />
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
        <div className="rounded-lg bg-emerald-50 px-3 py-2">
          <div className="text-emerald-700/70">Best (4w)</div>
          <div className="font-semibold text-emerald-800">{fmt(next4Best)}</div>
        </div>
        <div className="rounded-lg bg-slate-100 px-3 py-2">
          <div className="text-slate-500">Likely (4w)</div>
          <div className="font-semibold text-slate-900">{fmt(next4Likely)}</div>
        </div>
        <div className="rounded-lg bg-rose-50 px-3 py-2">
          <div className="text-rose-700/70">Worst (4w)</div>
          <div className="font-semibold text-rose-800">{fmt(next4Worst)}</div>
        </div>
      </div>

      <div className="mt-4 flex h-16 items-end gap-1">
        {buckets.map((b, i) => (
          <div key={i} className="flex-1" title={`${b.weekLabel}: ${fmt(b.likely)}`}>
            <div
              className="rounded-sm bg-emerald-500/80 transition group-hover:bg-emerald-600"
              style={{ height: `${Math.max(4, (b.likely / max) * 100)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-slate-400">
        <span>{buckets[0].weekLabel}</span>
        <span>{buckets[buckets.length - 1].weekLabel}</span>
      </div>
    </Link>
  );
}
