"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { SortHeader, useSortableRows, type SortableColumn } from "@/components/ui/sortable";
import { ExportExcelButton } from "@/components/ui/export-excel-button";

export type EmailLogRow = {
  id: string;
  sentAt: string;
  sentSort: number;
  subject: string;
  to: string;
  account: string;
  kind: string;
  status: string;
  entityName: string | null;
};

type Key = "sentAt" | "subject" | "to" | "account" | "entityName" | "kind" | "status";

const columns: SortableColumn<EmailLogRow, Key>[] = [
  { key: "sentAt", defaultDir: "desc", getValue: (r) => r.sentSort ?? 0 },
  { key: "subject", defaultDir: "asc", getValue: (r) => r.subject?.toLowerCase() ?? "" },
  { key: "to", defaultDir: "asc", getValue: (r) => r.to?.toLowerCase() ?? "" },
  { key: "account", defaultDir: "asc", getValue: (r) => r.account?.toLowerCase() ?? "" },
  { key: "entityName", defaultDir: "asc", getValue: (r) => (r.entityName ?? "\uffff").toLowerCase() },
  { key: "kind", defaultDir: "asc", getValue: (r) => r.kind?.toLowerCase() ?? "" },
  { key: "status", defaultDir: "asc", getValue: (r) => r.status?.toLowerCase() ?? "" },
];

export function EmailLogTable({ rows }: { rows: EmailLogRow[] }) {
  const { sorted, sortKey, sortDir, toggleSort } = useSortableRows(rows, columns, "sentAt", "desc");

  return (
    <Card>
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100">
        <span className="text-xs uppercase tracking-wide text-slate-500">{sorted.length} email(s)</span>
        <ExportExcelButton filename="email-log" sheetName="Email Log" rows={sorted} columns={[
          { header: "Sent", key: "sentAt", width: 18 },
          { header: "Subject", key: "subject", width: 50 },
          { header: "To", key: "to", width: 28 },
          { header: "Account", key: "account", width: 24 },
          { header: "Entity", key: "entityName", width: 22 },
          { header: "Type", key: "kind", width: 12 },
          { header: "Status", key: "status", width: 12 },
        ]} />
      </div>
      <CardContent className="p-0">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="px-4 py-3"><SortHeader label="Sent" sortKey="sentAt" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></th>
              <th className="px-4 py-3"><SortHeader label="Subject" sortKey="subject" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></th>
              <th className="px-4 py-3"><SortHeader label="To" sortKey="to" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></th>
              <th className="px-4 py-3"><SortHeader label="Account" sortKey="account" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></th>
              <th className="px-4 py-3"><SortHeader label="Entity" sortKey="entityName" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></th>
              <th className="px-4 py-3"><SortHeader label="Type" sortKey="kind" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></th>
              <th className="px-4 py-3"><SortHeader label="Status" sortKey="status" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} /></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sorted.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-slate-500">{r.sentAt}</td>
                <td className="px-4 py-3 font-medium text-slate-900"><Link href={`/email-log/${r.id}`} className="hover:underline">{r.subject}</Link></td>
                <td className="px-4 py-3 text-slate-600">{r.to}</td>
                <td className="px-4 py-3 text-slate-600">{r.account}</td>
                <td className="px-4 py-3 text-slate-600">{r.entityName ?? <span className="italic text-slate-400">—</span>}</td>
                <td className="px-4 py-3 text-slate-600">{r.kind}</td>
                <td className="px-4 py-3 text-slate-600">{r.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
