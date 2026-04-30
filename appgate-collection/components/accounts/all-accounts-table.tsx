"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { useSortableRows, SortHeader, type SortableColumn } from "@/components/ui/sortable";

export type AccountRow = {
  id: string;
  name: string;
  status: string;
  priority: string;
  totalAr: number;
  overdueAr: number;
  oldestDays: number;
  openInvoices: number;
  financeRep: string | null;
  csRep: string | null;
  salesRep: string | null;
  einvoicePlatform: string | null;
  contacts: number;
};

const STATUS_RANK: Record<string, number> = {
  Legal: 0, "Written Off": 1, "On Hold": 2, "In Dispute": 3, "Promise to Pay": 4, Current: 5,
};
const PRIORITY_RANK: Record<string, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };

type Key = "name" | "status" | "priority" | "totalAr" | "overdueAr" | "oldestDays" | "openInvoices" | "financeRep" | "csRep" | "salesRep" | "einvoicePlatform" | "contacts";

const columns: SortableColumn<AccountRow, Key>[] = [
  { key: "name", defaultDir: "asc", getValue: (r) => r.name?.toLowerCase() ?? "" },
  { key: "status", defaultDir: "asc", getValue: (r) => STATUS_RANK[r.status] ?? 99 },
  { key: "priority", defaultDir: "asc", getValue: (r) => PRIORITY_RANK[r.priority] ?? 99 },
  { key: "totalAr", defaultDir: "desc", getValue: (r) => r.totalAr },
  { key: "overdueAr", defaultDir: "desc", getValue: (r) => r.overdueAr },
  { key: "oldestDays", defaultDir: "desc", getValue: (r) => r.oldestDays },
  { key: "openInvoices", defaultDir: "desc", getValue: (r) => r.openInvoices },
  { key: "financeRep", defaultDir: "asc", getValue: (r) => (r.financeRep ?? "\uffff").toLowerCase() },
  { key: "csRep", defaultDir: "asc", getValue: (r) => (r.csRep ?? "\uffff").toLowerCase() },
  { key: "salesRep", defaultDir: "asc", getValue: (r) => (r.salesRep ?? "\uffff").toLowerCase() },
  { key: "einvoicePlatform", defaultDir: "asc", getValue: (r) => (r.einvoicePlatform ?? "\uffff").toLowerCase() },
  { key: "contacts", defaultDir: "desc", getValue: (r) => r.contacts },
];

function fmt(n: number) { return `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`; }

export function AllAccountsTable({ rows }: { rows: AccountRow[] }) {
  const { sorted, sortKey, sortDir, toggleSort } = useSortableRows(rows, columns, "overdueAr", "desc");
  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead><SortHeader label="Account" sortKey="name" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Status" sortKey="status" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
            <TableHead><SortHeader label="Platform" sortKey="einvoicePlatform" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Priority" sortKey="priority" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Total AR" sortKey="totalAr" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} align="right" /></TableHead>
              <TableHead><SortHeader label="Overdue" sortKey="overdueAr" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} align="right" /></TableHead>
              <TableHead><SortHeader label="Oldest" sortKey="oldestDays" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} align="right" /></TableHead>
              <TableHead><SortHeader label="Open Inv." sortKey="openInvoices" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} align="right" /></TableHead>
              <TableHead><SortHeader label="Finance Rep" sortKey="financeRep" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="CS Rep" sortKey="csRep" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
            <TableHead><SortHeader label="Sales Rep" sortKey="salesRep" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
            <TableHead><SortHeader label="Contacts" sortKey="contacts" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} align="right" /></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium">
                  <Link href={`/accounts/${r.id}`} className="text-slate-900 hover:text-sky-700 hover:underline">{r.name}</Link>
                </TableCell>
                <TableCell>
                  <Badge variant={r.status === "Legal" || r.status === "Written Off" ? "danger" : r.status === "On Hold" || r.status === "In Dispute" ? "warning" : r.status === "Promise to Pay" ? "info" : "success"}>{r.status}</Badge>
                </TableCell>
              <TableCell>
                {r.einvoicePlatform ? (
                  <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">{r.einvoicePlatform}</span>
                ) : (
                  <span className="text-slate-400">—</span>
                )}
              </TableCell>
                <TableCell>
                  <Badge variant={r.priority === "Critical" ? "danger" : r.priority === "High" ? "warning" : r.priority === "Medium" ? "info" : "muted"}>{r.priority}</Badge>
                </TableCell>
                <TableCell className="text-right tabular-nums">{fmt(r.totalAr)}</TableCell>
                <TableCell className={`text-right tabular-nums ${r.overdueAr > 0 ? "font-semibold text-rose-600" : "text-slate-500"}`}>{r.overdueAr > 0 ? fmt(r.overdueAr) : "\u2014"}</TableCell>
                <TableCell className="text-right tabular-nums text-slate-700">{r.oldestDays > 0 ? `${r.oldestDays}d` : "\u2014"}</TableCell>
                <TableCell className="text-right tabular-nums text-slate-700">{r.openInvoices}</TableCell>
                <TableCell className="text-slate-700">{r.financeRep ?? <span className="italic text-slate-400">Unassigned</span>}</TableCell>
                <TableCell className="text-slate-700">{r.csRep ?? <span className="italic text-slate-400">Unassigned</span>}</TableCell>
              <TableCell className="text-slate-700">{r.salesRep ?? <span className="italic text-slate-400">Unassigned</span>}</TableCell>
              <TableCell className="text-right tabular-nums">
                {r.contacts > 0 ? (
                  <span className="inline-flex min-w-[1.75rem] items-center justify-center rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-700">{r.contacts}</span>
                ) : (
                  <span className="text-slate-300">0</span>
                )}
              </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
