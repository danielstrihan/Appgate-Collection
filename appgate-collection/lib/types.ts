export type AccountStatus =
  | "Current"
  | "In Dispute"
  | "On Hold"
  | "Promise to Pay"
  | "Legal"
  | "Written Off";

export type Priority = "Critical" | "High" | "Medium" | "Low";

export type AgingBucket = "Current" | "1-30" | "31-60" | "61-90" | "90+";

export interface AgingBucketRow {
  bucket: AgingBucket;
  amount: number;
  count: number;
  percent: number;
  color: string;
}

export interface KpiSummary {
  totalAr: number;
  overdueAr: number;
  overduePercent: number;
  invoices31Plus: number;
  unappliedPayments: number;
}

export interface TopOverdueAccountRow {
  id: string;
  name: string;
  entityName: string | null;
  currency: string;
  overdueAr: number;
  overdueArLocal: number | null;
  totalAr: number;
  status: AccountStatus;
  priority: Priority;
  financeRep: string | null;
  csRep: string | null;
  salesRep: string | null;
  oldestDays: number;
}

export interface RepWithCounts {
  id: string;
  name: string;
  email: string;
  overdueAccounts: number;
}
