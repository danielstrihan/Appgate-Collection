"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ChevronDown, ChevronsUpDown, ChevronUp } from "lucide-react";

export type SortDir = "asc" | "desc";

export type SortableColumn<T, K extends string> = {
  key: K;
  defaultDir?: SortDir;
  getValue: (row: T) => string | number | null | undefined;
};

export function useSortableRows<T, K extends string>(
  rows: T[],
  columns: SortableColumn<T, K>[],
  initialKey: K,
  initialDir: SortDir = "desc",
) {
  const [sortKey, setSortKey] = useState<K>(initialKey);
  const [sortDir, setSortDir] = useState<SortDir>(initialDir);

  const colMap = useMemo(() => {
    const m = new Map<K, SortableColumn<T, K>>();
    columns.forEach((c) => m.set(c.key, c));
    return m;
  }, [columns]);

  const sorted = useMemo(() => {
    const col = colMap.get(sortKey);
    if (!col) return rows;
    const copy = [...rows];
    copy.sort((a, b) => {
      const av = col.getValue(a);
      const bv = col.getValue(b);
      const aNull = av === null || av === undefined;
      const bNull = bv === null || bv === undefined;
      if (aNull && bNull) return 0;
      if (aNull) return 1;
      if (bNull) return -1;
      let cmp = 0;
      if (typeof av === "number" && typeof bv === "number") {
        cmp = av - bv;
      } else {
        cmp = String(av).localeCompare(String(bv), undefined, { numeric: true, sensitivity: "base" });
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [rows, sortKey, sortDir, colMap]);

  function toggleSort(key: K) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      const col = colMap.get(key);
      setSortKey(key);
      setSortDir(col?.defaultDir ?? "asc");
    }
  }

  return { sorted, sortKey, sortDir, toggleSort };
}

export function SortIcon({
  active,
  dir,
}: {
  active: boolean;
  dir: SortDir;
}) {
  if (!active) return <ChevronsUpDown className="h-3.5 w-3.5 text-slate-400" />;
  return dir === "asc" ? (
    <ChevronUp className="h-3.5 w-3.5 text-slate-700" />
  ) : (
    <ChevronDown className="h-3.5 w-3.5 text-slate-700" />
  );
}

export function SortHeader<K extends string>({
  label,
  sortKey,
  activeKey,
  dir,
  onToggle,
  align = "left",
  className = "",
}: {
  label: ReactNode;
  sortKey: K;
  activeKey: K;
  dir: SortDir;
  onToggle: (k: K) => void;
  align?: "left" | "right" | "center";
  className?: string;
}) {
  const justify =
    align === "right" ? "justify-end" : align === "center" ? "justify-center" : "justify-start";
  return (
    <button
      type="button"
      onClick={() => onToggle(sortKey)}
      className={`inline-flex w-full items-center gap-1 ${justify} text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-slate-900 transition ${className}`}
    >
      <span>{label}</span>
      <SortIcon active={activeKey === sortKey} dir={dir} />
    </button>
  );
}
