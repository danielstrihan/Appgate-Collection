"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { useSortableRows, SortHeader, type SortableColumn } from "@/components/ui/sortable";
import { ExportExcelButton } from "@/components/ui/export-excel-button";

export type DisputeRow = {
  id: string;
  accountId: string;
  accountName: string;
  reason: string;
  owner: string;
  targetIso: string;
  targetSort: number;
  amount: number;
  status: "Open" | "Investigating" | "Awaiting Customer" | "Resolved" | "Rejected";
  ageDays: number;
  entityName: string | null;
  currency: string;
};

const STATUS_RANK: Record<DisputeRow["status"], number> = { Open: 0, Investigating: 1, "Awaiting Customer": 2, Resolved: 3, Rejected: 4 };

type Key = "accountName" | "entityName" | "reason" | "owner" | "target" | "amount" | "status" | "age";

const columns: SortableColumn<DisputeRow, Key>[] = [
  { key: "accountName", defaultDir: "asc", getValue: (r) => r.accountName.toLowerCase() },
  { key: "entityName", defaultDir: "asc", getValue: (r) => (r.entityName ?? "\uffff").toLowerCase() },
  { key: "reason", defaultDir: "asc", getValue: (r) => r.reason.toLowerCase() },
  { key: "owner", defaultDir: "asc", getValue: (r) => r.owner.toLowerCase() },
  { key: "target", defaultDir: "asc", getValue: (r) => r.targetSort },
  { key: "amount", defaultDir: "desc", getValue: (r) => r.amount },
  { key: "status", defaultDir: "asc", getValue: (r) => STATUS_RANK[r.status] ?? 99 },
  { key: "age", defaultDir: "desc", getValue: (r) => r.ageDays },
];

function fmt(n: number) { return `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`; }

export function DisputesTable({ rows }: { rows: DisputeRow[] }) {
  const { sorted, sortKey, sortDir, toggleSort } = useSortableRows(rows, columns, "age", "desc");
  return (
    <Card>
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100">
        <span className="text-xs uppercase tracking-wide text-slate-500">{sorted.length} dispute(s)</span>
        <ExportExcelButton filename="disputes" sheetName="Disputes" rows={sorted} columns={[
          { header: "Account", key: "accountName", width: 28 },
          { header: "Entity", key: "entityName", width: 24 },
          { header: "Reason", key: "reason", width: 28 },
          { header: "Owner", key: "owner", width: 24 },
          { header: "Target", key: "targetIso", width: 14 },
          { header: "Disputed (USD)", key: "amount", numFmt: "$#,##0", width: 16 },
          { header: "Currency", key: "currency", width: 10 },
          { header: "Status", key: "status", width: 18 },
          { header: "Age (days)", key: "ageDays", width: 12 },
        ]} />
      </div>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead><SortHeader label="Account" sortKey="accountName" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Entity" sortKey="entityName" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Reason" sortKey="reason" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Owner" sortKey="owner" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Target" sortKey="target" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Disputed" sortKey="amount" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} align="right" /></TableHead>
              <TableHead><SortHeader label="Status" sortKey="status" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Age" sortKey="age" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} align="right" /></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium"><Link href={`/accounts/${r.accountId}`} className="text-slate-900 hover:text-sky-700 hover:underline">{r.accountName}</Link></TableCell>
                <TableCell className="text-slate-700">{r.entityName ?? <span className="italic text-slate-400">—</span>}</TableCell>
                <TableCell className="text-slate-700">{r.reason}</TableCell>
                <TableCell className="text-slate-700">{r.owner}</TableCell>
                <TableCell className="text-slate-700">{r.targetIso}</TableCell>
                <TableCell className="text-right tabular-nums font-semibold text-slate-900">{fmt(r.amount)}</TableCell>
                <TableCell><Badge variant={r.status === "Open" || r.status === "Investigating" ? "warning" : r.status === "Awaiting Customer" ? "info" : r.status === "Resolved" ? "success" : "danger"}>{r.status}</Badge></TableCell>
                <TableCell className={`text-right tabular-nums ${r.ageDays > 30 ? "font-semibold text-rose-600" : "text-slate-700"}`}>{r.ageDays}d</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
