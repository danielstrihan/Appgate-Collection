"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { useSortableRows, SortHeader, type SortableColumn } from "@/components/ui/sortable";

export type EscalationRow = {
  id: string;
  accountId: string;
  accountName: string;
  escalatedTo: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  reason: string;
  ageDays: number;
  status: "Open" | "Acknowledged" | "In Progress" | "Resolved";
};

const SEVERITY_RANK: Record<EscalationRow["severity"], number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };
const STATUS_RANK: Record<EscalationRow["status"], number> = { Open: 0, Acknowledged: 1, "In Progress": 2, Resolved: 3 };

type Key = "accountName" | "escalatedTo" | "severity" | "reason" | "age" | "status";

const columns: SortableColumn<EscalationRow, Key>[] = [
  { key: "accountName", defaultDir: "asc", getValue: (r) => r.accountName.toLowerCase() },
  { key: "escalatedTo", defaultDir: "asc", getValue: (r) => r.escalatedTo.toLowerCase() },
  { key: "severity", defaultDir: "asc", getValue: (r) => SEVERITY_RANK[r.severity] ?? 99 },
  { key: "reason", defaultDir: "asc", getValue: (r) => r.reason.toLowerCase() },
  { key: "age", defaultDir: "desc", getValue: (r) => r.ageDays },
  { key: "status", defaultDir: "asc", getValue: (r) => STATUS_RANK[r.status] ?? 99 },
];

export function EscalationsTable({ rows }: { rows: EscalationRow[] }) {
  const { sorted, sortKey, sortDir, toggleSort } = useSortableRows(rows, columns, "severity", "asc");
  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead><SortHeader label="Account" sortKey="accountName" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Escalated to" sortKey="escalatedTo" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Severity" sortKey="severity" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Reason" sortKey="reason" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Age" sortKey="age" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} align="right" /></TableHead>
              <TableHead><SortHeader label="Status" sortKey="status" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium"><Link href={`/accounts/${r.accountId}`} className="text-slate-900 hover:text-sky-700 hover:underline">{r.accountName}</Link></TableCell>
                <TableCell className="text-slate-700">{r.escalatedTo}</TableCell>
                <TableCell><Badge variant={r.severity === "Critical" ? "danger" : r.severity === "High" ? "warning" : r.severity === "Medium" ? "info" : "muted"}>{r.severity}</Badge></TableCell>
                <TableCell className="text-slate-700 max-w-md truncate" title={r.reason}>{r.reason}</TableCell>
                <TableCell className={`text-right tabular-nums ${r.ageDays > 7 ? "font-semibold text-rose-600" : "text-slate-700"}`}>{r.ageDays}d</TableCell>
                <TableCell><Badge variant={r.status === "Open" ? "warning" : r.status === "Resolved" ? "success" : "info"}>{r.status}</Badge></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
