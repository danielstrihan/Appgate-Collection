// lib/reminder-templates.ts
// Template renderer for dunning reminder emails.
// Maps the dropdown options in account-workspace.tsx to specific
// stages in DUNNING_STAGES, then resolves [bracket] placeholders
// using values from the account, its invoices, and contacts.

import { DUNNING_STAGES, suggestStage, type DunningStage } from "./dunning";

// Built-in aliases: "stage-auto" picks via days-past-due; "friendly",
// "reminder", "final", "demand" are legacy short names. Any other string
// value is interpreted as a DunningStage.key (e.g. "reminder-4").
export type TemplateOptionKey =
  | "stage-auto"
  | "friendly"
  | "reminder"
  | "final"
  | "demand"
  | (string & {});

const OPTION_TO_STAGE_KEY: Record<string, string> = {
  friendly: "reminder-1",
  reminder: "reminder-3",
  final: "final-notice",
  demand: "legal-demand",
};

export function resolveStage(
  option: TemplateOptionKey,
  daysPastDue: number
): DunningStage {
  if (option === "stage-auto") return suggestStage(daysPastDue);
  // First try alias map (e.g. "reminder" -> "reminder-3"); fall back to
  // treating the option itself as a stage.key.
  const key = OPTION_TO_STAGE_KEY[option] ?? option;
  const found = DUNNING_STAGES.find((s) => s.key === key);
  return found ?? suggestStage(daysPastDue);
}

export type InvoiceRow = {
  invoiceNumber: string;
  poNumber?: string | null;
  invoiceDate?: string | null;
  dueDate?: string | null;
  daysOverdue?: number | null;
  amount: string;
  balance: string;
};

export type RenderContext = {
  accountName: string;
  contactName?: string | null;
  contactEmail?: string | null;
  financeRep?: string | null;
  csRep?: string | null;
  nsId?: string | null;
  sfId?: string | null;
  paymentTerms?: string | null;
  totalPastDue: string;
  oldestDaysOverdue: number;
  oldestInvoiceNumber?: string | null;
  oldestPoNumber?: string | null;
  oldestDueDate?: string | null;
  invoiceCount: number;
  invoices: InvoiceRow[];
  companyName: string;
};

function safe(s?: string | null, fallback: string = "-"): string {
  if (s === undefined || s === null) return fallback;
  const t = String(s).trim();
  return t.length === 0 ? fallback : t;
}

function formatInvoiceList(rows: InvoiceRow[]): string {
  if (!rows.length) return "";
  const header = "  Invoice #     PO #          Due Date     Days Late     Amount";
  const sep    = "  ----------    ----------    ----------   ----------    ----------";
  const lines = rows.map((r) => {
    const inv = (r.invoiceNumber || "").padEnd(12).slice(0, 12);
    const po  = (r.poNumber || "-").toString().padEnd(12).slice(0, 12);
    const due = (r.dueDate || "-").padEnd(12).slice(0, 12);
    const dl  = (r.daysOverdue == null ? "-" : String(r.daysOverdue)).padEnd(12).slice(0, 12);
    const amt = (r.balance || r.amount || "-").toString();
    return `  ${inv}  ${po}  ${due}  ${dl}  ${amt}`;
  });
  return [header, sep, ...lines].join("\n");
}

export function renderTemplate(template: string, ctx: RenderContext): string {
  const replacements: Array<[string, string]> = [
    ["[Name]", safe(ctx.contactName, ctx.accountName)],
    ["[Your Company]", ctx.companyName],
    ["[CSM Name]", safe(ctx.csRep, "your CSM")],
    ["[Finance Rep]", safe(ctx.financeRep, "your AR contact")],
    ["[#]", safe(ctx.oldestInvoiceNumber)],
    ["[PO#]", safe(ctx.oldestPoNumber)],
    ["[amount]", ctx.totalPastDue],
    ["[date]", safe(ctx.oldestDueDate)],
    ["[due date]", safe(ctx.oldestDueDate)],
    ["[X]", String(ctx.oldestDaysOverdue)],
    ["[ID]", safe(ctx.nsId, safe(ctx.sfId))],
    ["[Account #]", safe(ctx.nsId, "-")],
    ["[Bank Name]", "<bank name>"],
    ["[Company Legal Name]", ctx.companyName],
    ["[Routing #]", "<routing>"],
    ["[SWIFT Code]", "<swift>"],
    ["[Title]", "AP / Finance"],
    ["[Legal contact]", "our legal counsel"],
    ["[email/phone]", safe(ctx.contactEmail, "-")],
  ];

  let out = template;
  for (const [needle, value] of replacements) {
    out = out.split(needle).join(value);
  }

  out = out.split("[invoice list]").join(formatInvoiceList(ctx.invoices));

  out = out.replace(/\{\{#if poNumber\}\}([\s\S]*?)\{\{\/if\}\}/g, (_m, inner) =>
    ctx.oldestPoNumber && ctx.oldestPoNumber.trim() ? inner : ""
  );

  return out;
}

export function defaultSubject(stage: DunningStage, accountName: string): string {
  switch (stage.phase) {
    case "Pre-Due":
      return `Upcoming invoice reminder - ${accountName}`;
    case "Early Overdue":
      return `Reminder: outstanding balance for ${accountName}`;
    case "Mid Overdue":
      return `Past due notice - ${accountName}`;
    case "Late Overdue":
      return `Final notice - ${accountName}`;
    case "Terminal":
      return `Demand for payment - ${accountName}`;
    default:
      return `Reminder: outstanding balance for ${accountName}`;
  }
}
