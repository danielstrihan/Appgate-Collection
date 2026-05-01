"use client";
import { useMemo, useState } from "react";

type BucketInvoice = {
  invoiceId: string;
  accountName: string;
  amount: number;
  weight: number;
  status: string;
};

type Bucket = {
  weekLabel: string;
  best: number;
  likely: number;
  worst: number;
  invoices: BucketInvoice[];
};

const fmt = (n: number) =>
  "$" + n.toLocaleString("en-US", { maximumFractionDigits: 0 });

const fmtCompact = (n: number) => {
  if (n >= 1_000_000) return "$" + (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return "$" + Math.round(n / 1_000) + "k";
  return "$" + n;
};

function niceCeil(n: number) {
  if (n <= 0) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(n)));
  const f = n / exp;
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  return nice * exp;
}

export default function WeeklyChart({
  buckets,
  max,
}: {
  buckets: Bucket[];
  max: number;
}) {
  const [showRange, setShowRange] = useState(true);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const selectedBucket = selectedIdx !== null ? buckets[selectedIdx] : null;

  const { avgLikely, gridLines, scaleMax } = useMemo(() => {
    const nonZero = buckets.filter((b) => b.likely > 0);
    const avg =
      nonZero.length === 0
        ? 0
        : nonZero.reduce((s, b) => s + b.likely, 0) / nonZero.length;
    const sm = niceCeil(Math.max(max, 1) * 1.1);
    const lines = [0.25, 0.5, 0.75, 1].map((p) => sm * p);
    return { avgLikely: avg, gridLines: lines, scaleMax: sm };
  }, [buckets, max]);

  const avgPct = (avgLikely / scaleMax) * 100;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Weekly inflow projection
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Likely collections per week. Faded band shows worst–best range.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600 select-none cursor-pointer">
            <input
              type="checkbox"
              checked={showRange}
              onChange={(e) => setShowRange(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
            />
            Show range
          </label>
          <div className="hidden md:flex items-center gap-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" />
              Likely
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-3 bg-emerald-500" />
              Best
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-3 bg-rose-500" />
              Worst
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 flex h-72">
        {/* Y-axis labels */}
        <div className="relative w-12 shrink-0">
          {gridLines.map((v, i) => {
            const pct = (v / scaleMax) * 100;
            return (
              <div
                key={i}
                className="absolute right-2 -translate-y-1/2 text-[10px] text-slate-400"
                style={{ bottom: pct + "%" }}
              >
                {fmtCompact(v)}
              </div>
            );
          })}
        </div>

        {/* Plot area */}
        <div className="relative flex-1">
          {/* gridlines */}
          <div className="absolute inset-0 pointer-events-none">
            {gridLines.map((v, i) => {
              const pct = (v / scaleMax) * 100;
              return (
                <div
                  key={i}
                  className="absolute left-0 right-0 border-t border-dashed border-slate-200"
                  style={{ bottom: pct + "%" }}
                />
              );
            })}
            {avgLikely > 0 && (
              <div
                className="absolute left-0 right-0 border-t border-indigo-300"
                style={{ bottom: avgPct + "%" }}
              >
                <span className="absolute -top-3.5 right-1 rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-medium text-indigo-700">
                  avg {fmtCompact(avgLikely)}
                </span>
              </div>
            )}
          </div>

          {/* bars */}
          <div className="relative flex h-full items-end gap-2 px-1">
            {buckets.map((b, i) => {
              const hLikely = (b.likely / scaleMax) * 100;
              const hBest = (b.best / scaleMax) * 100;
              const hWorst = (b.worst / scaleMax) * 100;
              const empty = b.best === 0 && b.likely === 0 && b.worst === 0;
              return (
                <button
              key={i}
              type="button"
              onClick={() => setSelectedIdx(selectedIdx === i ? null : i)}
              className={`group relative flex h-full flex-1 flex-col items-center cursor-pointer focus:outline-none ${selectedIdx === i ? "ring-2 ring-indigo-400 rounded-md" : ""}`}
            >
                  <div className="relative h-full w-full">
                    {empty ? (
                      <div className="absolute inset-x-0 bottom-0 flex h-4 items-center justify-center text-[11px] text-slate-300">
                        —
                      </div>
                    ) : (
                      <>
                        {showRange && (
                          <div
                            className="absolute inset-x-2 rounded-md bg-indigo-100/80"
                            style={{
                              bottom: hWorst + "%",
                              height: Math.max(hBest - hWorst, 0) + "%",
                            }}
                          />
                        )}
                        {showRange && (
                          <div
                            className="absolute inset-x-1.5 h-0.5 bg-emerald-500"
                            style={{ bottom: "calc(" + hBest + "% - 1px)" }}
                          />
                        )}
                        {showRange && (
                          <div
                            className="absolute inset-x-1.5 h-0.5 bg-rose-500"
                            style={{ bottom: "calc(" + hWorst + "% - 1px)" }}
                          />
                        )}
                        <div
                          className="absolute inset-x-3 bottom-0 rounded-t-md bg-gradient-to-t from-indigo-500 to-indigo-400 ring-1 ring-inset ring-indigo-600/30 transition-colors group-hover:from-indigo-600 group-hover:to-indigo-500"
                          style={{ height: hLikely + "%" }}
                        />
                        <div
                          className="absolute inset-x-0 text-center text-[10px] font-medium text-indigo-700"
                          style={{ bottom: "calc(" + hLikely + "% + 4px)" }}
                        >
                          {fmtCompact(b.likely)}
                        </div>
                      </>
                    )}
                  </div>
                  {/* tooltip */}
                  <div className="pointer-events-none absolute left-1/2 -top-2 z-10 hidden w-48 -translate-x-1/2 -translate-y-full rounded-md border border-slate-200 bg-white p-2 text-xs shadow-lg group-hover:block">
                    <div className="font-semibold text-slate-900">{b.weekLabel}</div>
                    <div className="mt-1 flex justify-between"><span className="text-emerald-700">Best</span><span className="font-medium">{fmt(b.best)}</span></div>
                    <div className="flex justify-between"><span className="text-slate-700">Likely</span><span className="font-medium">{fmt(b.likely)}</span></div>
                    <div className="flex justify-between"><span className="text-rose-700">Worst</span><span className="font-medium">{fmt(b.worst)}</span></div>
                    <div className="mt-1 text-[10px] text-slate-400">{b.invoices.length} invoices</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* X-axis labels (aligned with bars) */}
      <div className="mt-2 flex pl-12">
        <div className="flex flex-1 gap-2 px-1">
          {buckets.map((b, i) => (
            <div key={i} className="flex-1 truncate text-center text-[10px] text-slate-500">
              {b.weekLabel}
            </div>
          ))}
        </div>
      </div>

      {selectedBucket ? (
        <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-wide text-slate-500">Breakdown for</div>
              <div className="text-base font-semibold text-slate-900">{selectedBucket.weekLabel}</div>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="text-emerald-700">Best <span className="font-semibold">{fmt(selectedBucket.best)}</span></span>
              <span className="text-indigo-700">Likely <span className="font-semibold">{fmt(selectedBucket.likely)}</span></span>
              <span className="text-rose-700">Worst <span className="font-semibold">{fmt(selectedBucket.worst)}</span></span>
              <button type="button" onClick={() => setSelectedIdx(null)} className="rounded-md border border-slate-300 bg-white px-2 py-0.5 text-slate-600 hover:bg-slate-100">Close</button>
            </div>
          </div>
          {selectedBucket.invoices.length === 0 ? (
            <div className="py-6 text-center text-slate-500">No invoices land in this week.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[11px] uppercase tracking-wide text-slate-500">
                    <th className="py-2 pr-3 font-medium">Customer</th>
                    <th className="py-2 pr-3 font-medium">Invoice</th>
                    <th className="py-2 pr-3 font-medium">Status</th>
                    <th className="py-2 pr-3 text-right font-medium">Amount</th>
                    <th className="py-2 pr-3 text-right font-medium">Likelihood</th>
                    <th className="py-2 text-right font-medium">Expected</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {[...selectedBucket.invoices].sort((a, b) => b.amount * b.weight - a.amount * a.weight).map((inv) => (
                    <tr key={inv.invoiceId} className="text-slate-700">
                      <td className="py-2 pr-3 font-medium text-slate-900">{inv.accountName}</td>
                      <td className="py-2 pr-3 font-mono text-xs text-slate-600">{inv.invoiceId}</td>
                      <td className="py-2 pr-3 text-xs">{inv.status}</td>
                      <td className="py-2 pr-3 text-right tabular-nums">{fmt(inv.amount)}</td>
                      <td className="py-2 pr-3 text-right tabular-nums text-slate-500">{Math.round(inv.weight * 100)}%</td>
                      <td className="py-2 text-right tabular-nums font-medium text-indigo-700">{fmt(inv.amount * inv.weight)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4 text-center text-xs text-slate-400">Click any bar to see the invoices contributing to that week.</div>
      )}
    </div>
  );
}
