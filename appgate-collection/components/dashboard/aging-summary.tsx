import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatCurrency, formatPercent } from "@/lib/aging";
import type { AgingBucketRow } from "@/lib/types";

function bucketToParam(bucket: string): string {
  if (bucket === "Current") return "current";
  if (bucket === "90+") return "90plus";
  return bucket;
}

export function AgingSummary({ rows }: { rows: AgingBucketRow[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold text-slate-900">
          Aging Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {rows.map((row) => (
          <Link
            key={row.bucket}
            href={`/accounts?aging=${bucketToParam(row.bucket)}`}
            className="block space-y-1.5 rounded-md -mx-2 px-2 py-1 hover:bg-slate-50 transition-colors group"
            title={`View accounts in ${row.bucket} bucket`}
          >
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span className="font-medium text-slate-700 group-hover:text-sky-700 group-hover:underline">
                  {row.bucket === "Current" ? "Current" : `${row.bucket} days`}
                </span>
                <span className="text-xs text-slate-400">({row.count})</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-semibold text-slate-900">
                  {formatCurrency(row.amount)}
                </span>
                <span className="text-xs text-slate-500">
                  {formatPercent(row.percent)}
                </span>
              </div>
            </div>
            <Progress value={row.percent} color={row.color} />
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
