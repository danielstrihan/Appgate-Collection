"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SortHeader, useSortableRows, type SortableColumn } from "@/components/ui/sortable";
import { ExportExcelButton } from "@/components/ui/export-excel-button";
import type { TopOverdueAccountRow } from "@/lib/types";
import { suggestStage, phaseColor } from "@/lib/dunning";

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

function statusVariant(status: string) {
  switch (status) {
    case "Current":
      return "success" as const;
    case "Promise to Pay":
      return "info" as const;
    case "In Dispute":
      return "warning" as const;
    case "On Hold":
      return "warning" as const;
    case "Legal":
    case "Written Off":
      return "danger" as const;
    default:
      return "muted" as const;
  }
}

const STATUS_RANK: Record<string, number> = {
  Legal: 0,
  "Written Off": 1,
  "On Hold": 2,
  "In Dispute": 3,
  "Promise to Pay": 4,
  Current: 5,
};

const PRIORITY_RANK: Record<string, number> = {
  Critical: 0,
  High: 1,
  Medium: 2,
  Low: 3,
};

type Key =
  | "name"
  | "entityName"
  | "overdueAr"
  | "oldestDays"
  | "dunningStage"
  | "status"
  | "priority"
  | "financeRep"
  | "csRep"
  | "salesRep";

const columns: SortableColumn<TopOverdueAccountRow, Key>[] = [
  { key: "name", defaultDir: "asc", getValue: (r) => r.name?.toLowerCase() ?? "" },
  { key: "entityName", defaultDir: "asc", getValue: (r) => r.entityName?.toLowerCase() ?? "￿" },
  { key: "overdueAr", defaultDir: "desc", getValue: (r) => r.overdueAr ?? 0 },
  { key: "oldestDays", defaultDir: "desc", getValue: (r) => r.oldestDays ?? 0 },
  { key: "dunningStage", defaultDir: "desc", getValue: (r) => suggestStage(r.oldestDays ?? 0).order },
  { key: "status", defaultDir: "asc", getValue: (r) => STATUS_RANK[r.status] ?? 99 },
  { key: "priority", defaultDir: "asc", getValue: (r) => PRIORITY_RANK[r.priority] ?? 99 },
  { key: "financeRep", defaultDir: "asc", getValue: (r) => r.financeRep?.toLowerCase() ?? "\uffff" },
  { key: "csRep", defaultDir: "asc", getValue: (r) => r.csRep?.toLowerCase() ?? "\uffff" },
  { key: "salesRep", defaultDir: "asc", getValue: (r) => r.salesRep?.toLowerCase() ?? "\uffff" },
];

export function TopOverdueTable({ rows }: { rows: TopOverdueAccountRow[] }) {
  const { sorted, sortKey, sortDir, toggleSort } = useSortableRows(rows, columns, "overdueAr", "desc");

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Top Overdue Accounts</CardTitle>
        <ExportExcelButton filename="top-overdue" sheetName="Top Overdue" rows={sorted} columns={[
          { header: "Account", key: "name", width: 28 },
          { header: "Entity", key: "entityName", width: 24 },
          { header: "Overdue (USD)", key: "overdueAr", numFmt: "$#,##0", width: 16 },
          { header: "Currency", key: "currency", width: 10 },
          { header: "Overdue (local)", key: "overdueArLocal", numFmt: "#,##0", width: 16 },
          { header: "Oldest (days)", key: "oldestDays", width: 12 },
            { header: "Dunning Stage", key: "dunningStage", width: 18 },
          { header: "Status", key: "status", width: 16 },
          { header: "Priority", key: "priority", width: 12 },
          { header: "Finance Rep", key: "financeRep", width: 18 },
          { header: "CS Rep", key: "csRep", width: 18 },
          { header: "Sales Rep", key: "salesRep", width: 18 },
        ]} />
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <SortHeader label="Account" sortKey="name" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} />
              </TableHead>
              <TableHead>
                <SortHeader label="Overdue" sortKey="overdueAr" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} />
              </TableHead>
              <TableHead>
                <SortHeader label="Oldest" sortKey="oldestDays" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Dunning Stage" sortKey="dunningStage" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} />
              </TableHead>
              <TableHead>
                <SortHeader label="Status" sortKey="status" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} />
              </TableHead>
              <TableHead>
                <SortHeader label="Priority" sortKey="priority" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} />
              </TableHead>
              <TableHead>
                <SortHeader label="Finance Rep" sortKey="financeRep" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} />
              </TableHead>
              <TableHead>
                <SortHeader label="CS Rep" sortKey="csRep" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} />
              </TableHead>
              <TableHead>
                <SortHeader label="Sales Rep" sortKey="salesRep" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} />
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium">
                  <Link href={`/accounts/${r.id}`} className="text-slate-900 hover:text-sky-700 hover:underline">{r.name}</Link>
                </TableCell>
                <TableCell className="text-slate-700">
                  {r.entityName ?? <span className="text-slate-400 italic">—</span>}
                </TableCell>
                <TableCell className="font-medium text-rose-600">
                  <div>${r.overdueAr.toLocaleString()}</div>
                  {r.currency !== "USD" && r.overdueArLocal != null ? (
                    <div className="text-rose-400 text-[10px] font-normal">{fmtLocal(r.overdueArLocal, r.currency)}</div>
                  ) : null}
                </TableCell>
                <TableCell>{r.oldestDays}d</TableCell>
                <TableCell>{(() => { const st = suggestStage(r.oldestDays ?? 0); return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${phaseColor(st.phase)}`}>{st.label}</span>; })()}</TableCell>
                <TableCell><Badge variant={statusVariant(r.status)}>{r.status}</Badge></TableCell>
                <TableCell><Badge variant={r.priority === "Critical" ? "danger" : r.priority === "High" ? "warning" : r.priority === "Medium" ? "info" : "muted"}>{r.priority}</Badge></TableCell>
                <TableCell>{r.financeRep ?? <span className="text-slate-400 italic">Unassigned</span>}</TableCell>
                <TableCell>{r.csRep ?? <span className="text-slate-400 italic">Unassigned</span>}</TableCell>
                <TableCell>{r.salesRep ?? <span className="text-slate-400 italic">Unassigned</span>}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
