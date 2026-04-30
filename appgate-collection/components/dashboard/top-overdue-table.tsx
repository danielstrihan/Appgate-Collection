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
import type { TopOverdueAccountRow } from "@/lib/types";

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
  | "overdueAr"
  | "oldestDays"
  | "status"
  | "priority"
  | "financeRep"
  | "csRep"
  | "salesRep";

const columns: SortableColumn<TopOverdueAccountRow, Key>[] = [
  { key: "name", defaultDir: "asc", getValue: (r) => r.name?.toLowerCase() ?? "" },
  { key: "overdueAr", defaultDir: "desc", getValue: (r) => r.overdueAr ?? 0 },
  { key: "oldestDays", defaultDir: "desc", getValue: (r) => r.oldestDays ?? 0 },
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
      <CardHeader>
        <CardTitle>Top Overdue Accounts</CardTitle>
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
                <SortHeader label="Oldest" sortKey="oldestDays" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} />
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
                <TableCell className="font-medium text-rose-600">${r.overdueAr.toLocaleString()}</TableCell>
                <TableCell>{r.oldestDays}d</TableCell>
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
