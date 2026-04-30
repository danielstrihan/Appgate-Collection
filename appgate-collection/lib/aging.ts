import type { AgingBucket } from "./types";

export const AGING_BUCKETS: AgingBucket[] = ["Current", "1-30", "31-60", "61-90", "90+"];

// Color language from CLAUDE.md
export const BUCKET_COLORS: Record<AgingBucket, string> = {
  "Current": "#16a34a", // green-600
  "1-30":    "#eab308", // yellow-500
  "31-60":   "#f97316", // orange-500
  "61-90":   "#ef4444", // red-500
  "90+":     "#991b1b", // dark red
};

export function bucketForDays(days: number): AgingBucket {
  if (days <= 0) return "Current";
  if (days <= 30) return "1-30";
  if (days <= 60) return "31-60";
  if (days <= 90) return "61-90";
  return "90+";
}

export function daysOverdue(dueDate: Date, now: Date = new Date()): number {
  const ms = now.getTime() - new Date(dueDate).getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}
