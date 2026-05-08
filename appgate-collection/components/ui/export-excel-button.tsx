"use client";

import { useState } from "react";
import { Download } from "lucide-react";

export type ExportColumn<T> = {
  header: string;
  key: string;
  width?: number;
  // Optional formatter; receives the source row
  get?: (r: T) => string | number | Date | null | undefined;
  // Number format string (Excel) e.g. "$#,##0" or "0.00%"
  numFmt?: string;
};

export type ExcelSheet<T = any> = {
  name: string;
  columns: ExportColumn<T>[];
  rows: T[];
};

type Props = {
  filename: string; // without extension
  sheets?: ExcelSheet[]; // multi-sheet
  // Single-sheet convenience
  sheetName?: string;
  columns?: ExportColumn<any>[];
  rows?: any[];
  label?: string;
  className?: string;
};

export function ExportExcelButton({
  filename,
  sheets,
  sheetName,
  columns,
  rows,
  label = "Export Excel",
  className,
}: Props) {
  const [busy, setBusy] = useState(false);
  const allSheets: ExcelSheet[] =
    sheets ??
    (columns && rows
      ? [{ name: sheetName ?? "Sheet1", columns, rows }]
      : []);

  const handleClick = async () => {
    if (busy || allSheets.length === 0) return;
    setBusy(true);
    try {
      const ExcelJS = (await import("exceljs")).default;
      const wb = new ExcelJS.Workbook();
      wb.creator = "Appgate Collections";
      wb.created = new Date();
      for (const s of allSheets) {
        const ws = wb.addWorksheet(s.name.slice(0, 31));
        ws.columns = s.columns.map((c) => ({
          header: c.header,
          key: c.key,
          width: c.width ?? Math.max(12, c.header.length + 2),
          style: c.numFmt ? { numFmt: c.numFmt } : undefined,
        }));
        // Bold header row
        ws.getRow(1).font = { bold: true };
        ws.getRow(1).fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFF1F5F9" }, // slate-100
        };
        for (const r of s.rows) {
          const obj: Record<string, any> = {};
          for (const c of s.columns) {
            const v = c.get ? c.get(r) : (r as any)[c.key];
            obj[c.key] = v ?? "";
          }
          ws.addRow(obj);
        }
        ws.views = [{ state: "frozen", ySplit: 1 }];
      }
      const buf = await wb.xlsx.writeBuffer();
      const blob = new Blob([buf], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const stamp = new Date().toISOString().slice(0, 10);
      a.download = `${filename}-${stamp}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Excel export failed", err);
      alert("Excel export failed: " + (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      className={
        className ??
        "inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 hover:text-slate-900 disabled:opacity-60"
      }
      title="Download as Excel (.xlsx)"
    >
      <Download className="h-3.5 w-3.5" />
      {busy ? "Preparing…" : label}
    </button>
  );
}
