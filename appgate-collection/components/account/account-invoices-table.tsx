"use client";

import { Badge } from "@/components/ui/badge";
import { SortHeader, useSortableRows, type SortableColumn } from "@/components/ui/sortable";

export type AccountInvoiceRow = {
  id: string;
  invoiceNum: string;
  dueDate: string; // ISO yyyy-mm-dd
  amount: number;
  balance: number;
  status: string;
  daysOverdue: number;
};

function fmt(n: number) {
  return n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

const STATUS_RANK: Record<string, number> = {
  Overdue: 0,
  Open: 1,
  Paid: 2,
  "Written Off": 3,
};

type Key = "invoiceNum" | "dueDate" | "amount" | "balance" | "status" | "daysOverdue";

const columns: SortableColumn<AccountInvoiceRow, Key>[] = [
  { key: "invoiceNum", defaultDir: "asc", getValue: (r) => r.invoiceNum?.toLowerCase() ?? "" },
  { key: "dueDate", defaultDir: "desc", getValue: (r) => r.dueDate ?? "" },
  { key: "amount", defaultDir: "desc", getValue: (r) => r.amount ?? 0 },
  { key: "balance", defaultDir: "desc", getValue: (r) => r.balance ?? 0 },
  { key: "status", defaultDir: "asc", getValue: (r) => STATUS_RANK[r.status] ?? 99 },
  { key: "daysOverdue", defaultDir: "desc", getValue: (r) => r.daysOverdue ?? 0 },
];

export function AccountInvoicesTable({ rows }: { rows: AccountInvoiceRow[] }) {
  const { sorted, sortKey, sortDir, toggleSort } = useSortableRows(rows, columns, "daysOverdue", "desc");

  return (
    <table className="w-full text-sm">
      <thead className="bg-slate-50 text-left">
        <tr>
          <th className="px-4 py-3"><SortHeader label="Invoice" sortKey="invoiceNum" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></th>
          <th className="px-4 py-3"><SortHeader label="Due" sortKey="dueDate" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></th>
          <th className="px-4 py-3 text-right"><SortHeader label="Amount" sortKey="amount" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} align="right" /></th>
          <th className="px-4 py-3 text-right"><SortHeader label="Balance" sortKey="balance" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} align="right" /></th>
          <th className="px-4 py-3"><SortHeader label="Status" sortKey="status" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></th>
          <th className="px-4 py-3 text-right"><SortHeader label="Days Overdue" sortKey="daysOverdue" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} align="right" /></th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {sorted.length === 0 ? (
          <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No invoices recorded</td></tr>
        ) : (
          sorted.map((inv) => (
            <tr key={inv.id} className="hover:bg-slate-50">
              <td className="px-4 py-3 font-medium text-slate-900">{inv.invoiceNum}</td>
              <td className="px-4 py-3 text-slate-600">{inv.dueDate}</td>
              <td className="px-4 py-3 text-right text-slate-700">{fmt(inv.amount)}</td>
              <td className="px-4 py-3 text-right font-semibold text-slate-900">{fmt(inv.balance)}</td>
              <td className="px-4 py-3">
                <Badge variant={inv.status === "Paid" ? "success" : inv.daysOverdue > 0 ? "danger" : "info"}>{inv.status}</Badge>
              </td>
              <td className="px-4 py-3 text-right">{inv.daysOverdue > 0 ? `${inv.daysOverdue}d` : "\u2014"}</td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}
