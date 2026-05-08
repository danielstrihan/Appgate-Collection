"use client";

import { useRouter } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/aging";
import type { AgingBucketRow } from "@/lib/types";
import { ExportExcelButton } from "@/components/ui/export-excel-button";

function bucketToParam(bucket: string): string {
  if (bucket === "Current") return "current";
  if (bucket === "90+") return "90plus";
  return bucket;
}

export function AgingBarChart({ rows }: { rows: AgingBucketRow[] }) {
  const router = useRouter();
  const data = rows.map((r) => ({
    name: r.bucket === "Current" ? "Current" : `${r.bucket}d`,
    bucket: r.bucket,
    amount: Math.round(r.amount),
    color: r.color,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-base font-semibold text-slate-900">
          <span>AR Aging</span>
          <div className="flex items-center gap-3">
            <span className="text-xs font-normal text-slate-400">Click a bar to drill in</span>
            <ExportExcelButton
              filename="ar-aging"
              sheetName="AR Aging"
              rows={data}
              columns={[
                { header: "Bucket", key: "name", width: 14 },
                { header: "Amount (USD)", key: "amount", numFmt: "$#,##0", width: 18 },
              ]}
            />
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent style={{ height: 240 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis
              stroke="#64748b"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip
              cursor={{ fill: "rgba(15,23,42,0.04)" }}
              contentStyle={{
                background: "white",
                border: "1px solid #e2e8f0",
                borderRadius: 8,
                fontSize: 12,
              }}
              formatter={(value) => [formatCurrency(Number(value) || 0), "Amount"]}
            />
            <Bar
              dataKey="amount"
              radius={[4, 4, 0, 0]}
              cursor="pointer"
              onClick={(d: { bucket?: string }) => {
                if (d?.bucket) router.push(`/accounts?aging=${bucketToParam(d.bucket)}`);
              }}
            >
              {data.map((d, i) => (
                <Cell key={i} fill={d.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
