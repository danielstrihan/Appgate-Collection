"use client";

import { Badge } from "@/components/ui/badge";
import { SortHeader, useSortableRows, type SortableColumn } from "@/components/ui/sortable";
import { ExportExcelButton } from "@/components/ui/export-excel-button";

export type AccountInvoiceRow = {
  id: string;
  invoiceNum: string;
  dueDate: string; // ISO yyyy-mm-dd
  amount: number;        // legacy USD amount (kept for sort)
  amountLocal: number | null;
  amountUsd: number | null;
  currency: string;
  balance: number;
  status: string;
  daysOverdue: number;
};

import { formatMoney, formatUsd, isForeign } from "@/lib/money";
import type { Currency } from "@/lib/money";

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
    <>
    <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100">
      <span className="text-xs uppercase tracking-wide text-slate-500">{sorted.length} invoice(s)</span>
      <ExportExcelButton filename="account-invoices" sheetName="Invoices" rows={sorted} columns={[
        { header: "Invoice", key: "invoiceNum", width: 16 },
        { header: "Due", key: "dueDate", width: 14 },
        { header: "Currency", key: "currency", width: 10 },
        { header: "Amount (local)", key: "amountLocal", numFmt: "#,##0", width: 16 },
        { header: "Amount (USD)", key: "amountUsd", numFmt: "$#,##0", width: 16 },
        { header: "Balance", key: "balance", numFmt: "#,##0", width: 14 },
        { header: "Status", key: "status", width: 14 },
        { header: "Days overdue", key: "daysOverdue", width: 14 },
      ]} />
    </div>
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
              <td className="px-4 py-3 text-right">
              <div className="font-medium text-slate-900">{formatMoney(inv.amountLocal ?? inv.amount, (inv.currency || "USD") as Currency)}</div>
              {isForeign(inv.currency) && (
                <div className="text-xs text-slate-500">{formatUsd(inv.amountUsd ?? inv.amount)} USD</div>
              )}
            </td>
              <td className="px-4 py-3 text-right">
                  <div className="font-semibold text-slate-900">{formatMoney(inv.balance, (inv.currency || "USD") as Currency)}</div>
                  {isForeign(inv.currency) && (
                    <div className="text-xs text-slate-500">{formatUsd((inv.amountUsd ?? inv.amount) * (inv.balance / ((inv.amountLocal ?? inv.amount) || 1)))} USD</div>
                  )}
                </td>
              <td className="px-4 py-3">
                <Badge variant={inv.status === "Paid" ? "success" : inv.daysOverdue > 0 ? "danger" : "info"}>{inv.status}</Badge>
              </td>
              <td className="px-4 py-3 text-right">{inv.daysOverdue > 0 ? `${inv.daysOverdue}d` : "\u2014"}</td>
            </tr>
          ))
        )}
      </tbody>
    </table>
    </>
  );
}
