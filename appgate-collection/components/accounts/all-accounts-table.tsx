"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { useSortableRows, SortHeader, type SortableColumn } from "@/components/ui/sortable";
import { suggestStage, phaseColor } from "@/lib/dunning";
import { ExportExcelButton } from "@/components/ui/export-excel-button";

export type AccountContactRow = {
  id: string;
  name: string;
  role: string;
  email: string | null;
  phone: string | null;
  isPrimary: boolean;
};

export type AccountRow = {
  entityName: string | null;
  currency: string | null;
  totalArLocal: number | null;
  overdueArLocal: number | null;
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
  contacts: AccountContactRow[];
};

const STATUS_RANK: Record<string, number> = {
  Current: 5, "Promise to Pay": 4, "In Dispute": 3, "On Hold": 2, "Written Off": 1, Legal: 0,
};
const PRIORITY_RANK: Record<string, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };

type Key = "name" | "status" | "priority" | "entityName" | "totalAr" | "overdueAr" | "oldestDays" | "dunningStage" | "openInvoices" | "financeRep" | "csRep" | "salesRep" | "einvoicePlatform" | "contacts";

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
  { key: "entityName", defaultDir: "asc", getValue: (r) => (r.entityName ?? "\uffff").toLowerCase() },
  { key: "contacts", defaultDir: "desc", getValue: (r) => r.contacts.length },
];

function fmt(n: number) { return `${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`; }
function fmtLocal(n: number, currency: string) {
  try { return new Intl.NumberFormat(undefined, { style: "currency", currency, currencyDisplay: "code", maximumFractionDigits: 0 }).format(n); } catch { return `${currency} ${n.toLocaleString()}`; }
}

export type AllAccountsSummary = { totalCustomers: number; openBalances: number; totalOverdue: number };

type ColId = "status" | "einvoicePlatform" | "entityName" | "priority" | "totalAr" | "overdueAr" | "oldestDays" | "dunningStage" | "openInvoices" | "financeRep" | "csRep" | "salesRep" | "contacts";

const COL_DEFS: { id: ColId; label: string }[] = [
  { id: "status", label: "Status" },
  { id: "einvoicePlatform", label: "Platform" },
  { id: "entityName", label: "Entity" },
  { id: "priority", label: "Priority" },
  { id: "totalAr", label: "Total AR" },
  { id: "overdueAr", label: "Overdue" },
  { id: "oldestDays", label: "Oldest" },
  { id: "dunningStage", label: "Dunning Stage" },
  { id: "openInvoices", label: "Open Inv." },
  { id: "financeRep", label: "Finance Rep" },
  { id: "csRep", label: "CS Rep" },
  { id: "salesRep", label: "Sales Rep" },
  { id: "contacts", label: "Contacts" },
];
const DEFAULT_VISIBLE: Record<ColId, boolean> = COL_DEFS.reduce((a, c) => { a[c.id] = true; return a; }, {} as Record<ColId, boolean>);
const LS_KEY = "appgate.allAccounts.cols.v2";

function formatContactsCell(cs: AccountContactRow[]) {
  return cs.map((c) => {
    const parts = [c.name];
    if (c.role) parts.push(`(${c.role})`);
    if (c.phone) parts.push(`— ${c.phone}`);
    if (c.email) parts.push(`— ${c.email}`);
    return parts.join(" ");
  }).join("; ");
}
function formatPhonesCell(cs: AccountContactRow[]) {
  return cs.filter((c) => c.phone).map((c) => `${c.name}: ${c.phone}`).join("; ");
}

const ACCOUNT_COLS = [
  { header: "Account", key: "name", width: 28 },
  { header: "Status", key: "status", width: 16 },
  { header: "eInvoice Platform", key: "einvoicePlatform", width: 14 },
  { header: "Entity", key: "entityName", width: 24 },
  { header: "Currency", key: "currency", width: 10 },
  { header: "Priority", key: "priority", width: 12 },
  { header: "Total AR (USD)", key: "totalAr", numFmt: "$#,##0", width: 16 },
  { header: "Total AR (local)", key: "totalArLocal", numFmt: "#,##0", width: 16 },
  { header: "Overdue (USD)", key: "overdueAr", numFmt: "$#,##0", width: 16 },
  { header: "Overdue (local)", key: "overdueArLocal", numFmt: "#,##0", width: 16 },
  { header: "Oldest (days)", key: "oldestDays", width: 12 },
  { header: "Dunning Stage", key: "dunningStage", width: 18 },
  { header: "Open invoices", key: "openInvoices", width: 14 },
  { header: "Finance Rep", key: "financeRep", width: 18 },
  { header: "CS Rep", key: "csRep", width: 18 },
  { header: "Sales Rep", key: "salesRep", width: 18 },
  { header: "Contacts (count)", key: "contactsCount", width: 12 },
  { header: "Contacts", key: "contactsList", width: 60 },
  { header: "Phones", key: "phonesList", width: 40 },
];

function buildAccountSheets(rows: AccountRow[], summary?: AllAccountsSummary) {
  const sheets: Array<{ name: string; columns: typeof ACCOUNT_COLS; rows: Record<string, unknown>[] }> = [];
  if (summary) {
    sheets.push({
      name: "Summary",
      columns: [
        { header: "Metric", key: "metric", width: 30 },
        { header: "Value", key: "value", numFmt: "#,##0", width: 20 },
      ] as unknown as typeof ACCOUNT_COLS,
      rows: [
        { metric: "Total customers", value: summary.totalCustomers },
        { metric: "Customers with open balances", value: summary.openBalances },
        { metric: "Total overdue (USD)", value: summary.totalOverdue },
        { metric: "Generated on", value: new Date().toISOString().slice(0, 10) },
      ],
    });
  }
  const expanded = rows.map((r) => ({
    ...r,
    contactsCount: r.contacts.length,
    contactsList: formatContactsCell(r.contacts),
    phonesList: formatPhonesCell(r.contacts),
  }));
  sheets.push({ name: "All Accounts", columns: ACCOUNT_COLS, rows: expanded as unknown as Record<string, unknown>[] });
  return sheets;
}

export function AllAccountsTable({ rows, summary }: { rows: AccountRow[]; summary?: AllAccountsSummary }) {
  const { sorted, sortKey, sortDir, toggleSort } = useSortableRows(rows, columns, "overdueAr", "desc");

  const [visible, setVisible] = useState<Record<ColId, boolean>>(DEFAULT_VISIBLE);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setVisible({ ...DEFAULT_VISIBLE, ...parsed });
      }
    } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem(LS_KEY, JSON.stringify(visible)); } catch {}
  }, [visible]);
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const isOn = (id: ColId) => visible[id] !== false;

  return (
    <Card>
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100">
        <span className="text-xs uppercase tracking-wide text-slate-500">{sorted.length} account(s)</span>
        <div className="flex items-center gap-2">
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              aria-expanded={open}
            >
              <span aria-hidden>{"⚙"}</span> Customize columns
            </button>
            {open && (
              <div className="absolute right-0 z-20 mt-1 w-56 rounded-md border border-slate-200 bg-white p-2 shadow-lg">
                <div className="px-1 pb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Show columns</div>
                <div className="max-h-72 overflow-auto">
                  {COL_DEFS.map((c) => (
                    <label key={c.id} className="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-xs text-slate-700 hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={isOn(c.id)}
                        onChange={(e) => setVisible((v) => ({ ...v, [c.id]: e.target.checked }))}
                      />
                      <span>{c.label}</span>
                    </label>
                  ))}
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-1.5 mt-1">
                  <button type="button" className="text-[11px] text-sky-700 hover:underline" onClick={() => setVisible({ ...DEFAULT_VISIBLE })}>Show all</button>
                  <button type="button" className="text-[11px] text-slate-500 hover:underline" onClick={() => setOpen(false)}>Done</button>
                </div>
              </div>
            )}
          </div>
          <ExportExcelButton filename="all-accounts" sheets={buildAccountSheets(sorted, summary)} />
        </div>
      </div>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead><SortHeader label="Account" sortKey="name" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>
              {isOn("status") && <TableHead><SortHeader label="Status" sortKey="status" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>}
              {isOn("einvoicePlatform") && <TableHead><SortHeader label="Platform" sortKey="einvoicePlatform" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>}
              {isOn("entityName") && <TableHead><SortHeader label="Entity" sortKey="entityName" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>}
              {isOn("priority") && <TableHead><SortHeader label="Priority" sortKey="priority" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>}
              {isOn("totalAr") && <TableHead><SortHeader label="Total AR" sortKey="totalAr" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} align="right" /></TableHead>}
              {isOn("overdueAr") && <TableHead><SortHeader label="Overdue" sortKey="overdueAr" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} align="right" /></TableHead>}
              {isOn("oldestDays") && <TableHead><SortHeader label="Oldest" sortKey="oldestDays" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} align="right" /></TableHead>}
          {isOn("dunningStage") && <TableHead><SortHeader label="Dunning Stage" sortKey="dunningStage" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>}
              {isOn("openInvoices") && <TableHead><SortHeader label="Open Inv." sortKey="openInvoices" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} align="right" /></TableHead>}
              {isOn("financeRep") && <TableHead><SortHeader label="Finance Rep" sortKey="financeRep" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>}
              {isOn("csRep") && <TableHead><SortHeader label="CS Rep" sortKey="csRep" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>}
              {isOn("salesRep") && <TableHead><SortHeader label="Sales Rep" sortKey="salesRep" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>}
              {isOn("contacts") && <TableHead><SortHeader label="Contacts" sortKey="contacts" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium">
                  <Link href={`/accounts/${r.id}`} className="text-slate-900 hover:text-sky-700 hover:underline">{r.name}</Link>
                </TableCell>
                {isOn("status") && (
                  <TableCell>
                    <Badge variant={r.status === "Legal" || r.status === "Written Off" ? "danger" : r.status === "On Hold" || r.status === "In Dispute" ? "warning" : r.status === "Promise to Pay" ? "info" : "success"}>{r.status}</Badge>
                  </TableCell>
                )}
                {isOn("einvoicePlatform") && (
                  <TableCell>
                    {r.einvoicePlatform ? (
                      <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">{r.einvoicePlatform}</span>
                    ) : (
                      <span className="text-slate-400">{"—"}</span>
                    )}
                  </TableCell>
                )}
                {isOn("entityName") && (
                  <TableCell className="text-slate-700">{r.entityName ?? <span className="italic text-slate-400">{"—"}</span>}</TableCell>
                )}
                {isOn("priority") && (
                  <TableCell>
                    <Badge variant={r.priority === "Critical" ? "danger" : r.priority === "High" ? "warning" : r.priority === "Medium" ? "info" : "muted"}>{r.priority}</Badge>
                  </TableCell>
                )}
                {isOn("totalAr") && (
                  <TableCell className="text-right tabular-nums">{fmt(r.totalAr)}{r.currency && r.currency !== "USD" && r.totalArLocal != null ? (<div className="text-[10px] font-normal text-slate-400">{fmtLocal(r.totalArLocal, r.currency)}</div>) : null}</TableCell>
                )}
                {isOn("overdueAr") && (
                  <TableCell className={`text-right tabular-nums ${r.overdueAr > 0 ? "font-semibold text-rose-600" : "text-slate-500"}`}>{r.overdueAr > 0 ? fmt(r.overdueAr) : "—"}{r.overdueAr > 0 && r.currency && r.currency !== "USD" && r.overdueArLocal != null ? (<div className="text-[10px] font-normal text-rose-400">{fmtLocal(r.overdueArLocal, r.currency)}</div>) : null}</TableCell>
                )}
                {isOn("oldestDays") && <TableCell className="text-right tabular-nums text-slate-700">{r.oldestDays > 0 ? `${r.oldestDays}d` : "—"}</TableCell>}
              {isOn("dunningStage") && <TableCell>{(() => { const st = suggestStage(r.oldestDays ?? 0); return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${phaseColor(st.phase)}`}>{st.label}</span>; })()}</TableCell>}
                {isOn("openInvoices") && <TableCell className="text-right tabular-nums text-slate-700">{r.openInvoices}</TableCell>}
                {isOn("financeRep") && <TableCell className="text-slate-700">{r.financeRep ?? <span className="italic text-slate-400">Unassigned</span>}</TableCell>}
                {isOn("csRep") && <TableCell className="text-slate-700">{r.csRep ?? <span className="italic text-slate-400">Unassigned</span>}</TableCell>}
                {isOn("salesRep") && <TableCell className="text-slate-700">{r.salesRep ?? <span className="italic text-slate-400">Unassigned</span>}</TableCell>}
                {isOn("contacts") && (
                  <TableCell>
                    {r.contacts.length > 0 ? (
                      <div className="space-y-1">
                        {r.contacts.map((c) => (
                          <div key={c.id} className="text-xs leading-tight">
                            <div className="font-medium text-slate-800">
                              {c.name}
                              {c.isPrimary && <span className="ml-1.5 inline-flex items-center rounded-sm bg-sky-50 px-1 py-px text-[9px] font-semibold uppercase tracking-wide text-sky-700">Primary</span>}
                              {c.role && <span className="ml-1 text-slate-500">{"·"} {c.role}</span>}
                            </div>
                            <div className="text-slate-500">
                              {c.phone ? <span className="tabular-nums">{c.phone}</span> : <span className="italic text-slate-400">no phone</span>}
                              {c.email && <span className="ml-2 text-slate-400">{c.email}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs italic text-slate-400">No contacts</span>
                    )}
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
