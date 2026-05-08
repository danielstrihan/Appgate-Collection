"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Mail,
  Calendar,
  AlertOctagon,
  ArrowUpRight,
  FileText,
  Pause,
  LayoutGrid,
  Send,
  Check,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  defaultSubject,
  renderTemplate,
  resolveStage,
  type InvoiceRow,
  type RenderContext,
  type TemplateOptionKey,
} from "@/lib/reminder-templates";
import { sendReminderAction } from "@/app/actions/reminder";
import { DUNNING_STAGES, suggestStage } from "@/lib/dunning";
import { FINANCE_USERS, emailForFinanceRep } from "@/lib/finance-team";
import { DunningStepper } from "@/components/account/dunning-stepper";

type TabKey =
  | "overview"
  | "reminder"
  | "promise"
  | "dispute"
  | "escalate"
  | "note"
  | "pause";

const TABS: { key: TabKey; label: string; icon: typeof Mail }[] = [
  { key: "overview", label: "Overview", icon: LayoutGrid },
  { key: "reminder", label: "Send reminder", icon: Mail },
  { key: "promise", label: "Log promise", icon: Calendar },
  { key: "dispute", label: "Open dispute", icon: AlertOctagon },
  { key: "escalate", label: "Escalate", icon: ArrowUpRight },
  { key: "note", label: "Add note", icon: FileText },
  { key: "pause", label: "Pause dunning", icon: Pause },
];

export type AccountWorkspaceInvoice = {
  id: string;
  invoiceNum: string;
  amount: number;
  balance: number;
  currency: string;
  dueDate: Date | string;
  status: string;
  agingDays: number;
  poNumber?: string | null;
};

export type AccountWorkspaceContact = {
  id: string;
  name: string;
  role: string;
  email?: string | null;
  isPrimary: boolean;
};

export function AccountWorkspace({
  accountId,
  accountName,
  accountEmail,
  overdueAr,
  oldestDays,
  status,
  invoices = [],
  contacts = [],
  billingEntityName,
  financeRep,
  csRep,
  nsId,
  sfId,
  children,
}: {
  accountId: string;
  accountName: string;
  accountEmail: string;
  overdueAr: number;
  oldestDays: number;
  status: string;
  invoices?: AccountWorkspaceInvoice[];
  contacts?: AccountWorkspaceContact[];
  billingEntityName?: string | null;
  financeRep?: string | null;
  csRep?: string | null;
  nsId?: string | null;
  sfId?: string | null;
  children: ReactNode;
}) {
  const [active, setActive] = useState<TabKey>("overview");

  return (
    <div className="space-y-6">
      <nav className="flex flex-wrap items-center gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
        {TABS.map((t, i) => {
          const Icon = t.icon;
          const isActive = active === t.key;
          return (
            <div key={t.key} className="flex items-center">
              {i === 1 && (
                <span className="mx-1 h-5 w-px bg-slate-200" aria-hidden />
              )}
              <button
                type="button"
                onClick={() => setActive(t.key)}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            </div>
          );
        })}
      </nav>

      {active === "overview" && children}
      {active === "reminder" && (
        <ReminderPanel
            accountId={accountId}
            accountName={accountName}
            accountEmail={accountEmail}
            overdueAr={overdueAr}
            oldestDays={oldestDays}
            status={status}
            invoices={invoices}
            contacts={contacts}
            billingEntityName={billingEntityName}
            financeRep={financeRep}
            csRep={csRep}
            nsId={nsId}
            sfId={sfId}
          />
      )}
      {active === "promise" && <PromisePanel overdueAr={overdueAr} />}
      {active === "dispute" && <DisputePanel />}
      {active === "escalate" && <EscalatePanel accountName={accountName} />}
      {active === "note" && <NotePanel />}
      {active === "pause" && <PausePanel />}
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">{label}</span>
      {children}
    </label>
  );
}

const inputCls =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200";

function ReminderPanel({
  accountId,
  accountName,
  accountEmail,
  overdueAr,
  oldestDays,
  status,
  invoices,
  contacts,
  billingEntityName,
  financeRep,
  csRep,
  nsId,
  sfId,
}: {
  accountId: string;
  accountName: string;
  accountEmail: string;
  overdueAr: number;
  oldestDays: number;
  status: string;
  invoices: AccountWorkspaceInvoice[];
  contacts: AccountWorkspaceContact[];
  billingEntityName?: string | null;
  financeRep?: string | null;
  csRep?: string | null;
  nsId?: string | null;
  sfId?: string | null;
}) {
  const [option, setOption] = useState<TemplateOptionKey>("stage-auto");
  const [toAddress, setToAddress] = useState<string>(accountEmail);
  const stage = useMemo(() => resolveStage(option, oldestDays), [option, oldestDays]);
  const isInternal = stage.key === "write-off-review";
  // Auto-fill the TO field when switching to/from internal mode.
  useEffect(() => {
    if (isInternal) {
      const repEmail = emailForFinanceRep(financeRep ?? null);
      setToAddress(repEmail ?? FINANCE_USERS[0].email);
    } else {
      setToAddress(accountEmail);
    }
    // We intentionally do NOT depend on accountEmail/financeRep so manual
    // edits stick when staying in the same mode.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInternal]);

  const overdueInvoices = useMemo(
    () =>
      invoices.filter(
        (i) => i.status === "Open" || i.status === "Overdue" || i.balance > 0
      ),
    [invoices]
  );

  const primaryContact = useMemo(
    () => contacts.find((c) => c.isPrimary) ?? contacts[0] ?? null,
    [contacts]
  );

  const ctx = useMemo<RenderContext>(() => {
    const rows: InvoiceRow[] = overdueInvoices.map((i) => {
      const due = i.dueDate instanceof Date ? i.dueDate : new Date(i.dueDate);
      const days = Math.max(
        0,
        Math.floor((Date.now() - due.getTime()) / 86_400_000)
      );
      return {
        invoiceNumber: i.invoiceNum,
        poNumber: i.poNumber ?? null,
        amount: `${i.currency} ${i.balance.toLocaleString()}`,
        dueDate: due.toISOString().slice(0, 10),
        daysOverdue: days,
        balance: `${i.currency} ${i.balance.toLocaleString()}`,
      };
    });
    const fallback: InvoiceRow = {
      invoiceNumber: "",
      poNumber: null,
      amount: "",
      dueDate: "",
      daysOverdue: 0,
      balance: "",
    };
    const oldest: InvoiceRow = rows.reduce<InvoiceRow>(
      (acc, r) => ((r.daysOverdue ?? 0) > (acc.daysOverdue ?? 0) ? r : acc),
      rows[0] ?? fallback
    );
    return {
      accountName,
      contactName: primaryContact?.name ?? null,
      contactEmail: primaryContact?.email ?? null,
      financeRep: financeRep ?? null,
      csRep: csRep ?? null,
      nsId: nsId ?? null,
      sfId: sfId ?? null,
      paymentTerms: "Net 30",
      totalPastDue: `$${overdueAr.toLocaleString()}`,
      oldestDaysOverdue: oldestDays,
      oldestInvoiceNumber: oldest.invoiceNumber || null,
      oldestPoNumber: oldest.poNumber ?? null,
      oldestDueDate: oldest.dueDate || null,
      invoiceCount: rows.length,
      invoices: rows,
      companyName: billingEntityName ?? "Appgate Collections",
    };
  }, [
    accountName,
    primaryContact,
    financeRep,
    csRep,
    nsId,
    sfId,
    overdueAr,
    oldestDays,
    overdueInvoices,
    billingEntityName,
  ]);

  const [subject, setSubject] = useState<string>(() => defaultSubject(stage, accountName));
  const [body, setBody] = useState<string>(() => renderTemplate(stage.template, ctx));
  const [sent, setSent] = useState(false);
  const [touched, setTouched] = useState(false);

  // Re-render subject/body when option (template) changes — unless user manually edited.
  useEffect(() => {
    if (touched) return;
    setSubject(defaultSubject(stage, accountName));
    setBody(renderTemplate(stage.template, ctx));
  }, [stage, accountName, ctx, touched]);

  // Attachment state — default all overdue invoices selected
  const [attachIds, setAttachIds] = useState<Set<string>>(
    () => new Set(overdueInvoices.map((i) => i.id))
  );
  const toggleAttach = (id: string) => {
    setAttachIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const attachInvoiceNos = overdueInvoices
    .filter((i) => attachIds.has(i.id))
    .map((i) => i.invoiceNum)
    .join(", ");

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Send reminder</CardTitle>
        <Badge variant="info">{stage.label}</Badge>
      </CardHeader>
      <CardContent>
        {sent ? (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            <Check className="h-4 w-4" /> Reminder sent and logged.
          </div>
        ) : (
          <form action={sendReminderAction} className="space-y-3">
            <DunningStepper
              current={suggestStage(oldestDays)}
              oldestDays={oldestDays}
              selectedKey={option}
              onPickStage={(stageKey) => setOption(stageKey as TemplateOptionKey)}
            />
            <input type="hidden" name="accountId" value={accountId} />
            <input type="hidden" name="stage" value={stage.label} />
            <input type="hidden" name="templateKey" value={stage.key} />
            <input type="hidden" name="invoiceNos" value={attachInvoiceNos} />
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <Field label={isInternal ? "To (internal)" : "To"}>
                {isInternal ? (
                  <select
                    className={inputCls}
                    name="sentTo"
                    value={toAddress}
                    onChange={(e) => setToAddress(e.target.value)}
                  >
                    {FINANCE_USERS.map((u) => (
                      <option key={u.email} value={u.email}>
                        {u.name} — {u.email}{u.role ? ` · ${u.role}` : ""}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    className={inputCls}
                    name="sentTo"
                    value={toAddress}
                    onChange={(e) => setToAddress(e.target.value)}
                  />
                )}
                {isInternal && (
                  <p className="mt-1 text-xs text-amber-700">
                    Internal finance communication — not sent to the customer.
                  </p>
                )}
              </Field>
              <Field label="Template">
                <select
                  className={inputCls}
                  value={option}
                  onChange={(e) => {
                    setOption(e.target.value as TemplateOptionKey);
                    setTouched(false);
                  }}
                >
                  <option value="stage-auto">Auto ({stage.label})</option>
                  {/* Standard reminder is always available regardless of current stage. */}
                  <option value="reminder">Standard reminder</option>
                  {/* Show every stage strictly later than the current one, in order. */}
                  {DUNNING_STAGES.filter((dst) => dst.order > stage.order).map((dst) => (
                    <option key={dst.key} value={dst.key}>
                      {dst.label}{dst.key === "write-off-review" ? " (internal)" : ""}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Subject">
              <input
                className={inputCls}
                name="subject"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  setTouched(true);
                }}
              />
            </Field>
            <Field label="Message">
              <textarea
                className={`${inputCls} h-56 resize-none font-mono text-xs`}
                name="body"
                value={body}
                onChange={(e) => {
                  setBody(e.target.value);
                  setTouched(true);
                }}
              />
            </Field>
            {overdueInvoices.length > 0 && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-600">
                  <FileText className="h-3.5 w-3.5" /> Attach invoices ({attachIds.size}/{overdueInvoices.length})
                </div>
                <ul className="space-y-1.5">
                  {overdueInvoices.map((i) => (
                    <li key={i.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={attachIds.has(i.id)}
                        onChange={() => toggleAttach(i.id)}
                        className="h-4 w-4 rounded border-slate-300"
                      />
                      <span className="font-medium text-slate-800">{i.invoiceNum}</span>
                      <span className="text-slate-500">— {i.currency} {i.balance.toLocaleString()}</span>
                      <span className="ml-auto text-xs text-slate-400">[demo PDF]</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs italic text-slate-500">
                  Once NetSuite is connected, the actual invoice and credit-memo PDFs from NetSuite will be attached instead of the demo files.
                </p>
              </div>
            )}
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                Status:{" "}
                <span className="font-medium text-slate-700">{status}</span>
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setOption("stage-auto");
                    setTouched(false);
                  }}
                >
                  Reset
                </Button>
                <Button type="submit" size="sm" onClick={() => setSent(true)}>
                  <Send className="h-3.5 w-3.5" /> Send reminder
                </Button>
              </div>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

function PromisePanel({ overdueAr }: { overdueAr: number }) {
  const [saved, setSaved] = useState(false);
  const today = new Date();
  const def = new Date(today.getTime() + 14 * 86400000).toISOString().slice(0, 10);
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Log promise to pay</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {saved ? (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            <Check className="h-4 w-4" /> Promise logged. Dunning paused until promise date.
          </div>
        ) : null}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Field label="Promise amount">
            <input className={inputCls} type="number" defaultValue={overdueAr} />
          </Field>
          <Field label="Promise date">
            <input className={inputCls} type="date" defaultValue={def} />
          </Field>
        </div>
        <Field label="Method">
          <select className={inputCls} defaultValue="ach">
            <option value="ach">ACH transfer</option>
            <option value="wire">Wire</option>
            <option value="check">Check</option>
            <option value="card">Credit card</option>
          </select>
        </Field>
        <Field label="Notes from contact">
          <textarea className={`${inputCls} h-24 resize-none`} placeholder="Spoke with AP, will release wire on Friday..." />
        </Field>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setSaved(false)}>Reset</Button>
          <Button size="sm" onClick={() => setSaved(true)}>Log promise</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function DisputePanel() {
  const [saved, setSaved] = useState(false);
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Open dispute</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {saved ? (
          <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
            <Check className="h-4 w-4" /> Dispute opened. Account moved to In Dispute.
          </div>
        ) : null}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Field label="Reason">
            <select className={inputCls} defaultValue="pricing">
              <option value="pricing">Pricing discrepancy</option>
              <option value="quality">Product quality</option>
              <option value="contract">Contract / PO mismatch</option>
              <option value="duplicate">Duplicate invoice</option>
              <option value="other">Other</option>
            </select>
          </Field>
          <Field label="Owner">
            <select className={inputCls} defaultValue="cs">
              <option value="cs">CS team</option>
              <option value="sales">Sales team</option>
              <option value="finance">Finance</option>
              <option value="legal">Legal</option>
            </select>
          </Field>
          <Field label="Target resolution">
            <input className={inputCls} type="date" />
          </Field>
          <Field label="Disputed amount">
            <input className={inputCls} type="number" placeholder="0.00" />
          </Field>
        </div>
        <Field label="Description">
          <textarea className={`${inputCls} h-24 resize-none`} placeholder="Describe the dispute..." />
        </Field>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setSaved(false)}>Reset</Button>
          <Button size="sm" onClick={() => setSaved(true)}>Open dispute</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function EscalatePanel({ accountName }: { accountName: string }) {
  const [saved, setSaved] = useState(false);
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Escalate</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {saved ? (
          <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
            <Check className="h-4 w-4" /> Escalation submitted for {accountName}.
          </div>
        ) : null}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Field label="Escalate to">
            <select className={inputCls} defaultValue="manager">
              <option value="manager">Collections Manager</option>
              <option value="controller">Controller</option>
              <option value="cfo">CFO</option>
              <option value="legal">Legal / outside counsel</option>
            </select>
          </Field>
          <Field label="Severity">
            <select className={inputCls} defaultValue="high">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </Field>
        </div>
        <Field label="Reason for escalation">
          <textarea className={`${inputCls} h-24 resize-none`} placeholder="Customer unresponsive after 3 reminders..." />
        </Field>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setSaved(false)}>Reset</Button>
          <Button size="sm" onClick={() => setSaved(true)}>Submit escalation</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function NotePanel() {
  const [saved, setSaved] = useState(false);
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Add internal note</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {saved ? (
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
            <Check className="h-4 w-4" /> Note saved to activity log.
          </div>
        ) : null}
        <Field label="Visibility">
          <select className={inputCls} defaultValue="team">
            <option value="team">Internal team only</option>
            <option value="finance">Finance only</option>
            <option value="private">Private (just me)</option>
          </select>
        </Field>
        <Field label="Note">
          <textarea className={`${inputCls} h-32 resize-none`} placeholder="Left voicemail with AP. Will follow up Friday..." />
        </Field>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setSaved(false)}>Reset</Button>
          <Button size="sm" onClick={() => setSaved(true)}>Save note</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function PausePanel() {
  const [saved, setSaved] = useState(false);
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Pause dunning</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {saved ? (
          <div className="flex items-center gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-800">
            <Check className="h-4 w-4" /> Dunning paused. Automated reminders are suspended.
          </div>
        ) : null}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Field label="Pause until">
            <input className={inputCls} type="date" />
          </Field>
          <Field label="Reason">
            <select className={inputCls} defaultValue="dispute">
              <option value="dispute">Active dispute</option>
              <option value="promise">Promise to pay logged</option>
              <option value="hold">Account on hold</option>
              <option value="legal">Sent to legal</option>
              <option value="other">Other</option>
            </select>
          </Field>
        </div>
        <Field label="Internal note">
          <textarea className={`${inputCls} h-24 resize-none`} placeholder="Holding all reminders until customer confirms PO..." />
        </Field>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setSaved(false)}>Resume</Button>
          <Button size="sm" onClick={() => setSaved(true)}>Pause dunning</Button>
        </div>
      </CardContent>
    </Card>
  );
}
