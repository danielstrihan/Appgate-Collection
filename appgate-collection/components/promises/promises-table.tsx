"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { useSortableRows, SortHeader, type SortableColumn } from "@/components/ui/sortable";
import { ExportExcelButton } from "@/components/ui/export-excel-button";

export type PromiseRow = {
  id: string;
  accountId: string;
  accountName: string;
  amount: number;
  promiseDateIso: string;
  promiseDateSort: number;
  method: string;
  status: "Active" | "At Risk" | "Broken" | "Kept";
  owner: string;
  pauseDunning: boolean;
  entityName: string | null;
  currency: string;
  amountLocal: number | null;
};

const STATUS_RANK: Record<PromiseRow["status"], number> = { "At Risk": 0, Broken: 1, Active: 2, Kept: 3 };

type Key = "accountName" | "entityName" | "amount" | "promiseDate" | "method" | "status" | "owner";

const columns: SortableColumn<PromiseRow, Key>[] = [
  { key: "accountName", defaultDir: "asc", getValue: (r) => r.accountName.toLowerCase() },
  { key: "entityName", defaultDir: "asc", getValue: (r) => (r.entityName ?? "\uffff").toLowerCase() },
  { key: "amount", defaultDir: "desc", getValue: (r) => r.amount },
  { key: "promiseDate", defaultDir: "asc", getValue: (r) => r.promiseDateSort },
  { key: "method", defaultDir: "asc", getValue: (r) => r.method.toLowerCase() },
  { key: "status", defaultDir: "asc", getValue: (r) => STATUS_RANK[r.status] ?? 99 },
  { key: "owner", defaultDir: "asc", getValue: (r) => r.owner.toLowerCase() },
];

function fmt(n: number) { return `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`; }
function fmtLocal(n: number, currency: string) { try { return new Intl.NumberFormat(undefined, { style: "currency", currency, currencyDisplay: "code", maximumFractionDigits: 0 }).format(n); } catch { return `${currency} ${n.toLocaleString()}`; } }

export function PromisesTable({ rows }: { rows: PromiseRow[] }) {
  const { sorted, sortKey, sortDir, toggleSort } = useSortableRows(rows, columns, "promiseDate", "asc");
  return (
    <Card>
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100">
        <span className="text-xs uppercase tracking-wide text-slate-500">{sorted.length} promise(s)</span>
        <ExportExcelButton filename="promises" sheetName="Promises" rows={sorted} columns={[
          { header: "Account", key: "accountName", width: 28 },
          { header: "Entity", key: "entityName", width: 24 },
          { header: "Amount (USD)", key: "amount", numFmt: "$#,##0", width: 14 },
          { header: "Currency", key: "currency", width: 10 },
          { header: "Local amount", key: "amountLocal", numFmt: "#,##0", width: 14 },
          { header: "Promise date", key: "promiseDateIso", width: 14 },
          { header: "Method", key: "method", width: 14 },
          { header: "Status", key: "status", width: 12 },
          { header: "Owner", key: "owner", width: 18 },
          { header: "Pause dunning", key: "pauseDunning", get: (r:any) => r.pauseDunning ? "Yes" : "No", width: 14 },
        ]} />
      </div>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead><SortHeader label="Account" sortKey="accountName" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Entity" sortKey="entityName" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Amount" sortKey="amount" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} align="right" /></TableHead>
              <TableHead><SortHeader label="Promise date" sortKey="promiseDate" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Method" sortKey="method" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Status" sortKey="status" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead><SortHeader label="Owner" sortKey="owner" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              <TableHead className="text-xs uppercase tracking-wide text-slate-500">Dunning</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium">
                  <Link href={`/accounts/${r.accountId}`} className="text-slate-900 hover:text-sky-700 hover:underline">{r.accountName}</Link>
                </TableCell>
                <TableCell className="text-slate-700">{r.entityName ?? <span className="italic text-slate-400">—</span>}</TableCell>
                <TableCell className="text-right tabular-nums font-semibold text-slate-900"><div>{fmt(r.amount)}</div>{r.currency !== "USD" && r.amountLocal != null ? (<div className="text-[10px] font-normal text-slate-500">{fmtLocal(r.amountLocal, r.currency)}</div>) : null}</TableCell>
                <TableCell className="text-slate-700">{r.promiseDateIso}</TableCell>
                <TableCell className="text-slate-700">{r.method}</TableCell>
                <TableCell>
                  <Badge variant={r.status === "At Risk" ? "warning" : r.status === "Broken" ? "danger" : r.status === "Kept" ? "success" : "info"}>{r.status}</Badge>
                </TableCell>
                <TableCell className="text-slate-700">{r.owner}</TableCell>
                <TableCell>
                  {r.pauseDunning ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-700">Paused</span>
                  ) : (
                    <span className="text-xs text-slate-400">Active</span>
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
