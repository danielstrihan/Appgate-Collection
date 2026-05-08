"use client";
import { useMemo, useState } from "react";
import { ExportExcelButton } from "@/components/ui/export-excel-button";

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
  const [scenario, setScenario] = useState<"best" | "likely" | "worst">("likely");
  const getInvW = (inv: any): number => { const w = inv["weight"] as number; if (scenario === "best")  return (inv.weightBest  ?? w); if (scenario === "worst") return (inv.weightWorst ?? w); return w; };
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
          <ExportExcelButton
            filename="forecast-13w"
            sheets={[
              {
                name: "Weekly summary",
                columns: [
                  { header: "Week", key: "weekLabel", width: 16 },
                  { header: "Best (USD)", key: "best", numFmt: "$#,##0", width: 14 },
                  { header: "Likely (USD)", key: "likely", numFmt: "$#,##0", width: 14 },
                  { header: "Worst (USD)", key: "worst", numFmt: "$#,##0", width: 14 },
                  { header: "Invoice count", key: "count", get: (b: any) => b.invoices.length, width: 14 },
                ],
                rows: buckets.map((b) => ({
                  ...b,
                  weekNumber: b.weekNumber,
                  weekStartIso: b.weekStart.toISOString().slice(0, 10),
                  weekEndIso: b.weekEnd.toISOString().slice(0, 10),
                })),
              },
              {
                name: "Invoice detail",
                columns: [
                  { header: "Week #", key: "weekNumber", width: 8 },
                  { header: "Week start", key: "weekStartIso", width: 12 },
                  { header: "Week end", key: "weekEndIso", width: 12 },
                  { header: "Customer", key: "accountName", width: 28 },
                  { header: "Invoice", key: "invoiceId", width: 16 },
                  { header: "Status", key: "status", width: 16 },
                  { header: "Amount (USD)", key: "amount", numFmt: "$#,##0", width: 14 },
                  { header: "Likelihood", key: "weight", numFmt: "0%", width: 12 },
                  { header: "Expected (USD)", key: "expected", numFmt: "$#,##0", width: 16 },
                ],
                rows: buckets.flatMap((b) => b.invoices.map((inv) => ({
                  weekNumber: b.weekNumber,
                  weekStartIso: b.weekStart.toISOString().slice(0, 10),
                  weekEndIso: b.weekEnd.toISOString().slice(0, 10),
                  accountName: inv.accountName,
                  entityName: inv.entityName,
                  invoiceId: inv.invoiceId,
                  status: inv.status,
                  amount: inv.amount,
                  amountLocal: inv.amountLocal,
                  currency: inv.currency,
                  weight: getInvW(inv),
                  expected: inv.amount * getInvW(inv),
                }))),
              },
            ]}
          />
        <div className="hidden md:flex items-center gap-1.5 text-xs">
          {([
            { k: "best",   label: "Best",   dot: "bg-emerald-500", ring: "ring-emerald-500", txt: "text-emerald-700" },
            { k: "likely", label: "Likely", dot: "bg-sky-500",     ring: "ring-sky-500",     txt: "text-sky-700" },
            { k: "worst",  label: "Worst",  dot: "bg-amber-500",   ring: "ring-amber-500",   txt: "text-amber-700" },
          ] as const).map((c) => {
            const active = scenario === c.k;
            return (
              <button
                key={c.k}
                type="button"
                onClick={() => setScenario(c.k)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 transition ${active ? `bg-white ring-2 ${c.ring} ${c.txt} font-medium` : "text-slate-500 hover:text-slate-800"}`}
              >
                <span className={`h-2 w-2 rounded-full ${c.dot}`} />
                {c.label}
              </button>
            );
          })}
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
                className="absolute left-0 right-0 border-t border-slate-300"
                style={{ bottom: avgPct + "%" }}
              >
                <span className="absolute -top-3.5 right-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-900">
                  avg {fmtCompact(avgLikely)}
                </span>
              </div>
            )}
          </div>

          {/* bars */}
          <div className="relative flex h-full items-end gap-2 px-1">
            {buckets.map((b, i) => {
              const hSel = (b[scenario] / scaleMax) * 100;
          const hLikely = (b.likely / scaleMax) * 100;
              const hBest = (b.best / scaleMax) * 100;
              const hWorst = (b.worst / scaleMax) * 100;
              const empty = b.best === 0 && b.likely === 0 && b.worst === 0;
              return (
                <button
              key={i}
              type="button"
              onClick={() => setSelectedIdx(selectedIdx === i ? null : i)}
              className={`group relative flex h-full flex-1 flex-col items-center cursor-pointer focus:outline-none ${selectedIdx === i ? "ring-2 ring-slate-500 rounded-md" : ""}`}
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
                            className="absolute inset-x-2 rounded-md bg-slate-200/60"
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
                          className={`absolute inset-x-3 bottom-0 rounded-t-md bg-gradient-to-t ring-1 ring-inset transition-colors ${({best: "from-emerald-600 to-emerald-500 ring-emerald-700/30 group-hover:from-emerald-700 group-hover:to-emerald-600", likely: "from-sky-600 to-sky-500 ring-sky-700/30 group-hover:from-sky-700 group-hover:to-sky-600", worst: "from-amber-600 to-amber-500 ring-amber-700/30 group-hover:from-amber-700 group-hover:to-amber-600"} as const)[scenario]}`}
                          style={{ height: hSel + "%" }}
                        />
                        <div
                          className="absolute inset-x-0 text-center text-[10px] font-medium text-slate-900"
                          style={{ bottom: "calc(" + hSel + "% + 4px)" }}
                        >
                          {fmtCompact(b[scenario])}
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
              <span className="text-slate-900">Likely <span className="font-semibold">{fmt(selectedBucket.likely)}</span></span>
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
                    <th className="py-2 pr-3 font-medium">Entity</th>
                    <th className="py-2 pr-3 font-medium">Invoice</th>
                    <th className="py-2 pr-3 font-medium">Status</th>
                    <th className="py-2 pr-3 text-right font-medium">Amount</th>
                    <th className="py-2 pr-3 text-right font-medium">Likelihood</th>
                    <th className="py-2 text-right font-medium">Expected</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {[...selectedBucket.invoices].filter((i) => getInvW(i) > 0).sort((a, b) => b.amount * getInvW(b) - a.amount * getInvW(a)).map((inv) => (
                    <tr key={inv.invoiceId} className="text-slate-700 align-top">
                      <td className="py-2 pr-3 font-medium text-slate-900">{inv.accountName}</td>
                      <td className="py-2 pr-3 text-xs text-slate-600">{inv.entityName ?? "—"}</td>
                      <td className="py-2 pr-3 font-mono text-xs text-slate-600">{inv.invoiceId}</td>
                      <td className="py-2 pr-3 text-xs">{inv.status}</td>
                      <td className="py-2 pr-3 text-right tabular-nums">
                        <div>{fmt(inv.amount)}</div>
                        {inv.amountLocal != null && inv.currency !== "USD" ? (
                          <div className="text-xs text-slate-500">{inv.currency} {Math.round(inv.amountLocal).toLocaleString()}</div>
                        ) : null}
                      </td>
                      <td className="py-2 pr-3 text-right tabular-nums text-slate-500">{Math.round(getInvW(inv) * 100)}%</td>
                      <td className="py-2 text-right tabular-nums font-medium text-slate-900">
                        <div>{fmt(inv.amount * getInvW(inv))}</div>
                        {inv.amountLocal != null && inv.currency !== "USD" ? (
                          <div className="text-xs text-slate-500">{inv.currency} {Math.round(inv.amountLocal * getInvW(inv)).toLocaleString()}</div>
                        ) : null}
                      </td>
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
