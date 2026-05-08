import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Info } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { BackLink } from "@/components/ui/back-link";
import { getOpenInvoicesForForecast } from "@/lib/queries/forecast";
import { forecastInflows, expectedSlipDays, collectionWeights } from "@/lib/forecast";

export const dynamic = "force-dynamic";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

function monthLabelFromSlug(slug: string): string | null {
  // slug like "may-2026" -> "May 2026"
  const m = slug.match(/^([a-z]+)-(\d{4})$/i);
  if (!m) return null;
  const mon = m[1].slice(0, 1).toUpperCase() + m[1].slice(1, 3).toLowerCase();
  return `${mon} ${m[2]}`;
}

export default async function MonthDetailPage({ params }: { params: Promise<{ month: string }> }) {
  const { month: slug } = await params;
  const monthLabel = monthLabelFromSlug(slug);
  if (!monthLabel) notFound();

  const invoices = await getOpenInvoicesForForecast();
  const today = new Date();
  const buckets = forecastInflows(invoices, today, 13);
  const monthBuckets = buckets.filter((b) => b.monthLabel === monthLabel);

  if (monthBuckets.length === 0) {
    return (
      <div>
        <BackLink fallbackHref="/forecast" />
        <PageHeader title={`Forecast \u2014 ${monthLabel}`} subtitle="No weekly buckets fall in this month within the 13-week horizon." />
        <div className="p-8">
          <Link href="/forecast" className="inline-flex items-center gap-1 text-sm text-sky-700 hover:underline">
            <ArrowLeft className="h-4 w-4" /> Back to forecast
          </Link>
        </div>
      </div>
    );
  }

  const totals = monthBuckets.reduce(
    (acc, b) => ({ best: acc.best + b.best, likely: acc.likely + b.likely, worst: acc.worst + b.worst }),
    { best: 0, likely: 0, worst: 0 },
  );

  // Flatten invoice contributions for this month
  type Row = {
    invoiceId: string;
    accountName: string;
    amount: number;
    weight: number;
    status: string;
    weekLabel: string;
    expectedBest: number;
    expectedLikely: number;
    expectedWorst: number;
  };
  const rows: Row[] = [];
  for (const b of monthBuckets) {
    for (const inv of b.invoices) {
      const w = collectionWeights(inv.status);
      rows.push({
        invoiceId: inv.invoiceId,
        accountName: inv.accountName,
        amount: inv.amount,
        weight: inv.weight,
        status: inv.status,
        weekLabel: b.weekLabel,
        expectedBest: inv.amount * w.best,
        expectedLikely: inv.amount * w.likely,
        expectedWorst: inv.amount * w.worst,
      });
    }
  }
  rows.sort((a, b) => b.expectedLikely - a.expectedLikely);

  const invoiceCount = rows.length;
  const grossOpen = rows.reduce((s, r) => s + r.amount, 0);

  return (
    <div>
      <PageHeader
        title={`Forecast \u2014 ${monthLabel}`}
        subtitle={`${monthBuckets.length} weekly bucket${monthBuckets.length === 1 ? "" : "s"} \u2022 ${invoiceCount} invoice${invoiceCount === 1 ? "" : "s"} contributing \u2022 ${fmt(grossOpen)} gross open`}
      />
      <div className="p-8 space-y-6">
        <Link href="/forecast" className="inline-flex items-center gap-1 text-sm text-sky-700 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to forecast
        </Link>

        {/* Scenario totals */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-5">
            <div className="text-xs uppercase tracking-wide text-emerald-700">Best case</div>
            <div className="mt-1 text-2xl font-semibold text-emerald-700">{fmt(totals.best)}</div>
            <p className="mt-1 text-xs text-slate-500">Optimistic collection probability per status</p>
          </div>
          <div className="rounded-xl border border-slate-300 bg-white p-5">
            <div className="text-xs uppercase tracking-wide text-slate-700">Likely</div>
            <div className="mt-1 text-2xl font-semibold text-slate-900">{fmt(totals.likely)}</div>
            <p className="mt-1 text-xs text-slate-500">Base case used in dashboard rollups</p>
          </div>
          <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-5">
            <div className="text-xs uppercase tracking-wide text-rose-700">Worst case</div>
            <div className="mt-1 text-2xl font-semibold text-rose-700">{fmt(totals.worst)}</div>
            <p className="mt-1 text-xs text-slate-500">Pessimistic collection probability per status</p>
          </div>
        </section>

        {/* Weekly breakdown */}
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <header className="border-b border-slate-100 p-5">
            <h2 className="text-base font-semibold text-slate-900">Weekly buckets in {monthLabel}</h2>
            <p className="mt-1 text-xs text-slate-500">Each invoice is placed in exactly one week based on due date plus a status-based slip, then weighted by collection probability.</p>
          </header>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">Week</th>
                <th className="px-5 py-3 text-right">Invoices</th>
                <th className="px-5 py-3 text-right">Best</th>
                <th className="px-5 py-3 text-right">Likely</th>
                <th className="px-5 py-3 text-right">Worst</th>
              </tr>
            </thead>
            <tbody>
              {monthBuckets.map((b) => (
                <tr key={b.weekLabel} className="border-t border-slate-100">
                  <td className="px-5 py-2.5 font-medium text-slate-700">{b.weekLabel}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums text-slate-700">{b.invoices.length}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums text-emerald-700">{fmt(b.best)}</td>
                  <td className="px-5 py-2.5 text-right font-semibold tabular-nums text-slate-900">{fmt(b.likely)}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums text-rose-700">{fmt(b.worst)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50/60">
                <td className="px-5 py-3 text-xs uppercase tracking-wide text-slate-500">Month total</td>
                <td className="px-5 py-3 text-right tabular-nums text-slate-700">{invoiceCount}</td>
                <td className="px-5 py-3 text-right tabular-nums font-semibold text-emerald-700">{fmt(totals.best)}</td>
                <td className="px-5 py-3 text-right font-semibold tabular-nums text-slate-900">{fmt(totals.likely)}</td>
                <td className="px-5 py-3 text-right tabular-nums font-semibold text-rose-700">{fmt(totals.worst)}</td>
              </tr>
            </tfoot>
          </table>
        </section>

        {/* Calculation explanation */}
        <section className="rounded-xl border border-amber-200 bg-amber-50/50 p-5">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 shrink-0 text-amber-700" />
            <div className="text-sm text-slate-700 space-y-2">
              <p className="font-semibold text-amber-900">How {monthLabel} was calculated</p>
              <p>
                For each open invoice we compute an expected pay-week:
                <span className="ml-1 font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-amber-200">
                  payWeek = startOfWeek(dueDate + slipDays(status))
                </span>
              </p>
              <p>The slip days reflect how late each status historically pays:</p>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs sm:grid-cols-3">
                <li>Current: <strong>+0d</strong></li>
                <li>Promise: <strong>+7d</strong></li>
                <li>Overdue: <strong>+14d</strong></li>
                <li>On Hold: <strong>+30d</strong></li>
                <li>Dispute: <strong>+45d</strong></li>
                <li>Legal: <strong>+90d</strong></li>
              </ul>
              <p>Then the invoice amount is multiplied by a collection probability per scenario:</p>
              <ul className="grid grid-cols-1 gap-x-6 gap-y-1 text-xs sm:grid-cols-2">
                <li>Current: best 100% / likely 97% / worst 92%</li>
                <li>Promise: best 95% / likely 85% / worst 60%</li>
                <li>Overdue: best 90% / likely 78% / worst 55%</li>
                <li>On Hold: best 70% / likely 55% / worst 30%</li>
                <li>Dispute: best 55% / likely 35% / worst 15%</li>
                <li>Legal: best 40% / likely 20% / worst 5%</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Invoice contributions */}
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <header className="border-b border-slate-100 p-5">
            <h2 className="text-base font-semibold text-slate-900">Invoice contributions</h2>
            <p className="mt-1 text-xs text-slate-500">Sorted by likely contribution. Status-based weights applied.</p>
          </header>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">Account</th>
                <th className="px-5 py-3">Invoice</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Pay-week</th>
                <th className="px-5 py-3 text-right">Open</th>
                <th className="px-5 py-3 text-right">Weight</th>
                <th className="px-5 py-3 text-right">Likely $</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.invoiceId} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-5 py-2.5 font-medium text-slate-800">{r.accountName}</td>
                  <td className="px-5 py-2.5 text-slate-600">{r.invoiceId}</td>
                  <td className="px-5 py-2.5">
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {r.status}
                    </span>
                    <span className="ml-2 text-xs text-slate-400">+{expectedSlipDays(r.status)}d slip</span>
                  </td>
                  <td className="px-5 py-2.5 text-xs text-slate-500">{r.weekLabel}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums text-slate-700">{fmt(r.amount)}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums text-slate-500">{(r.weight * 100).toFixed(0)}%</td>
                  <td className="px-5 py-2.5 text-right font-semibold tabular-nums text-slate-900">{fmt(r.expectedLikely)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
