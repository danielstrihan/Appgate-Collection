"use client";

import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, BUCKET_COLORS } from "@/lib/aging";
import type { AccountStatus, Priority } from "@/lib/types";
import type { QueueRow } from "@/lib/queries/queue";

function fmtLocal(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      currencyDisplay: "code",
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return currency + " " + Math.round(amount).toLocaleString();
  }
}

import { QueueActions } from "./queue-actions";
import { SortHeader, useSortableRows, type SortableColumn } from "@/components/ui/sortable";
import { ExportExcelButton } from "@/components/ui/export-excel-button";

function statusVariant(s: AccountStatus) {
  switch (s) {
    case "In Dispute":
      return "destructive" as const;
    case "Promise to Pay":
      return "default" as const;
    case "On Hold":
      return "secondary" as const;
    case "Legal":
      return "destructive" as const;
    case "Written Off":
      return "outline" as const;
    default:
      return "outline" as const;
  }
}

function priorityVariant(p: Priority) {
  switch (p) {
    case "Critical":
      return "destructive" as const;
    case "High":
      return "destructive" as const;
    case "Medium":
      return "secondary" as const;
    default:
      return "outline" as const;
  }
}

function RiskPill({ score }: { score: number }) {
  const tone =
    score >= 75
      ? "bg-red-100 text-red-700 border-red-200"
      : score >= 50
      ? "bg-amber-100 text-amber-700 border-amber-200"
      : score >= 25
      ? "bg-yellow-50 text-yellow-700 border-yellow-200"
      : "bg-slate-100 text-slate-600 border-slate-200";
  return (
    <span className={`inline-flex h-7 min-w-[2.25rem] items-center justify-center rounded-full border px-2 text-xs font-semibold ${tone}`}>
      {score}
    </span>
  );
}

const STATUS_RANK: Record<string, number> = {
  Legal: 0,
  "Written Off": 1,
  "On Hold": 2,
  "In Dispute": 3,
  "Promise to Pay": 4,
  Current: 5,
};
const PRIORITY_RANK: Record<string, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };

type Key =
  | "riskScore"
  | "name"
  | "oldestDays"
  | "openInvoices"
  | "overdueAr"
  | "status"
  | "priority"
  | "financeRep";

const columns: SortableColumn<QueueRow, Key>[] = [
  { key: "riskScore", defaultDir: "desc", getValue: (r) => r.riskScore ?? 0 },
  { key: "name", defaultDir: "asc", getValue: (r) => r.name?.toLowerCase() ?? "" },
  { key: "entityCode", defaultDir: "asc", getValue: (r) => r.entityCode ?? "\uffff" },
  { key: "oldestDays", defaultDir: "desc", getValue: (r) => r.oldestDays ?? 0 },
  { key: "openInvoices", defaultDir: "desc", getValue: (r) => r.openInvoices ?? 0 },
  { key: "overdueAr", defaultDir: "desc", getValue: (r) => r.overdueAr ?? 0 },
  { key: "status", defaultDir: "asc", getValue: (r) => STATUS_RANK[r.status] ?? 99 },
  { key: "priority", defaultDir: "asc", getValue: (r) => PRIORITY_RANK[r.priority] ?? 99 },
  { key: "financeRep", defaultDir: "asc", getValue: (r) => r.financeRep?.toLowerCase() ?? "\uffff" },
];

export function QueueTable({ rows }: { rows: QueueRow[] }) {
  const { sorted, sortKey, sortDir, toggleSort } = useSortableRows(rows, columns, "riskScore", "desc");

  return (
    <Card>
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100">
        <span className="text-xs uppercase tracking-wide text-slate-500">{sorted.length} account(s)</span>
        <ExportExcelButton filename="work-queue" sheetName="Work Queue" rows={sorted} columns={[
          { header: "Risk", key: "riskScore", width: 8 },
          { header: "Account", key: "name", width: 28 },
          { header: "Entity", key: "entityName", width: 24 },
          { header: "Aging (days)", key: "oldestDays", width: 12 },
          { header: "Bucket", key: "oldestBucket", width: 12 },
          { header: "Open invoices", key: "openInvoices", width: 14 },
          { header: "Overdue (USD)", key: "overdueAr", numFmt: "$#,##0", width: 16 },
          { header: "Currency", key: "currency", width: 10 },
          { header: "Overdue (local)", key: "overdueArLocal", numFmt: "#,##0", width: 16 },
          { header: "Status", key: "status", width: 16 },
          { header: "Priority", key: "priority", width: 12 },
          { header: "Finance Rep", key: "financeRep", width: 18 },
          { header: "E-invoice platform", key: "einvoicePlatform", width: 16 },
        ]} />
      </div>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead><SortHeader label="Risk" sortKey="riskScore" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Account" sortKey="name" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Entity" sortKey="entityCode" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
          <TableHead><SortHeader label="Aging" sortKey="oldestDays" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead className="text-right"><SortHeader label="Open Inv." sortKey="openInvoices" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} align="right" /></TableHead>
              <TableHead className="text-right"><SortHeader label="Overdue" sortKey="overdueAr" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} align="right" /></TableHead>
              <TableHead><SortHeader label="Status" sortKey="status" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Priority" sortKey="priority" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Rep" sortKey="financeRep" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="py-12 text-center text-sm text-slate-400">
                  Nothing in your queue. Nice work \ud83c\udf89
                </TableCell>
              </TableRow>
            ) : (
              sorted.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell><RiskPill score={r.riskScore} /></TableCell>
                  <TableCell className="font-medium text-slate-900">
                    <Link href={`/accounts/${r.id}`} className="hover:underline">{r.name}</Link>
                    {(r.einvoicePlatform || r.pendingPoCount > 0) ? (
                      <div className="mt-0.5 flex items-center gap-1.5 text-[10px]">
                        {r.einvoicePlatform ? (
                          <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-1.5 py-0.5 font-medium text-indigo-700">{r.einvoicePlatform}</span>
                        ) : null}
                        {r.pendingPoCount > 0 ? (
                          <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-1.5 py-0.5 font-medium text-amber-800" title={`${r.pendingPoCount} invoice(s) need a PO before reminder`}>PO needed ({r.pendingPoCount})</span>
                        ) : null}
                      </div>
                    ) : null}
                  </TableCell>
              <TableCell>
                {r.entityName ? (
                  <span className="text-slate-700" title={r.entityCode ?? ""}>{r.entityName}</span>
                ) : (
                  <span className="text-slate-400 text-xs italic">—</span>
                )}
              </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${BUCKET_COLORS[r.oldestBucket] ?? "bg-slate-300"}`} />
                      <span className="text-sm text-slate-700">{r.oldestDays}d</span>
                      <span className="text-xs text-slate-400">({r.oldestBucket})</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right text-slate-600">{r.openInvoices}</TableCell>
                  <TableCell className="text-right font-semibold text-red-600">
                    <div>{formatCurrency(r.overdueAr)}</div>
                    {r.currency !== "USD" && r.overdueArLocal != null ? (
                      <div className="text-red-400 text-[10px] font-normal">{fmtLocal(r.overdueArLocal, r.currency)}</div>
                    ) : null}
                  </TableCell>
                  <TableCell><Badge variant={statusVariant(r.status)}>{r.status}</Badge></TableCell>
                  <TableCell><Badge variant={priorityVariant(r.priority)}>{r.priority}</Badge></TableCell>
                  <TableCell className="text-slate-600">{r.financeRep ?? <span className="text-slate-400">Unassigned</span>}</TableCell>
                  <TableCell className="text-right"><QueueActions accountId={r.id} accountName={r.name} /></TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
