'use client';

import Link from 'next/link';
import { ArrowRight, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { forecastInflows, totalScenario, type ForecastInvoice } from '@/lib/forecast';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

type Scenario = 'best' | 'likely' | 'worst';

const BAR_CLASSES: Record<Scenario, { solid: string; faded: string; hover: string }> = {
  best:   { solid: 'bg-emerald-500', faded: 'bg-emerald-500/60', hover: 'group-hover:bg-emerald-600' },
  likely: { solid: 'bg-sky-500',     faded: 'bg-sky-500/60',     hover: 'group-hover:bg-sky-600' },
  worst:  { solid: 'bg-amber-500',   faded: 'bg-amber-500/60',   hover: 'group-hover:bg-amber-600' },
};

export function ForecastWidget({ invoices }: { invoices: ForecastInvoice[] }) {
  const [scenario, setScenario] = useState<Scenario>('likely');

  const today = new Date();
  const buckets = forecastInflows(invoices, today, 13);
  const next4 = buckets.slice(0, 4);
  const next4Likely = next4.reduce((s, b) => s + b.likely, 0);
  const next4Best = next4.reduce((s, b) => s + b.best, 0);
  const next4Worst = next4.reduce((s, b) => s + b.worst, 0);
  const totalSelected = totalScenario(buckets, scenario);
  const max = Math.max(...buckets.map((b) => b[scenario]), 1);

  const scenarioLabel: Record<Scenario, string> = {
    best: 'Best scenario',
    likely: 'Likely scenario',
    worst: 'Worst scenario',
  };

  const cards: { key: Scenario; label: string; value: number; bg: string; bgActive: string; text: string; valueText: string; ring: string }[] = [
    { key: 'best',   label: 'Best (4w)',   value: next4Best,   bg: 'bg-emerald-50', bgActive: 'bg-emerald-100', text: 'text-emerald-700/70', valueText: 'text-emerald-800', ring: 'ring-emerald-500' },
    { key: 'likely', label: 'Likely (4w)', value: next4Likely, bg: 'bg-sky-50',     bgActive: 'bg-sky-100',     text: 'text-sky-700/70',     valueText: 'text-sky-800',     ring: 'ring-sky-500' },
    { key: 'worst',  label: 'Worst (4w)',  value: next4Worst,  bg: 'bg-amber-50',   bgActive: 'bg-amber-100',   text: 'text-amber-700/70',   valueText: 'text-amber-800',   ring: 'ring-amber-500' },
  ];

  const bar = BAR_CLASSES[scenario];

  return (
    <div className="group block rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
            <TrendingUp className="h-4 w-4 text-emerald-500" />
            13-Week Cash Inflow Forecast
          </div>
          <div className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">{fmt(totalSelected)}</div>
          <div className="mt-1 text-xs text-slate-500">{scenarioLabel[scenario]} • next 13 weeks</div>
        </div>
        <Link href="/forecast" aria-label="Open forecast" className="text-slate-400 transition hover:text-slate-700">
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
        {cards.map((c) => {
          const active = scenario === c.key;
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => setScenario(c.key)}
              className={`rounded-lg px-3 py-2 text-left transition ${active ? `${c.bgActive} ring-2 ${c.ring}` : `${c.bg} hover:brightness-95`}`}
              aria-pressed={active}
            >
              <div className={c.text}>{c.label}</div>
              <div className={`font-semibold ${c.valueText}`}>{fmt(c.value)}</div>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex h-20 items-end gap-1">
        {buckets.map((b, i) => {
          const value = b[scenario];
          const isZero = value <= 0;
          const heightPct = isZero ? 0 : Math.max(6, (value / max) * 100);
          return (
            <div key={i} className="flex h-full flex-1 items-end justify-center" title={`${b.weekLabel}: ${fmt(value)}`}>
              {isZero ? (
                <div className={`w-1/3 rounded-sm ${bar.faded} transition ${bar.hover}`} style={{ height: '2px' }} />
              ) : (
                <div className={`w-full rounded-sm ${bar.solid} transition ${bar.hover}`} style={{ height: `${heightPct}%` }} />
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-slate-500">
        <span>{buckets[0].weekLabel}</span>
        <span>{buckets[buckets.length - 1].weekLabel}</span>
      </div>
    </div>
  );
}
