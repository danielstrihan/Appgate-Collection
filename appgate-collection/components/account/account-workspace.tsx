"use client";

import { useState, type ReactNode } from "react";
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

export function AccountWorkspace({
  accountName,
  accountEmail,
  overdueAr,
  oldestDays,
  status,
  children,
}: {
  accountName: string;
  accountEmail: string;
  overdueAr: number;
  oldestDays: number;
  status: string;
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
        <ReminderPanel accountName={accountName} accountEmail={accountEmail} overdueAr={overdueAr} oldestDays={oldestDays} status={status} />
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

function ReminderPanel({ accountName, accountEmail, overdueAr, oldestDays, status }: { accountName: string; accountEmail: string; overdueAr: number; oldestDays: number; status: string }) {
  const stage = oldestDays <= 0 ? "Pre-due" : oldestDays <= 14 ? "Stage 1 \u2014 Friendly" : oldestDays <= 30 ? "Stage 2 \u2014 Reminder" : oldestDays <= 60 ? "Stage 3 \u2014 Past Due" : oldestDays <= 90 ? "Stage 4 \u2014 Final Notice" : "Stage 5 \u2014 Demand";
  const [subject, setSubject] = useState(`Reminder: outstanding balance for ${accountName}`);
  const [body, setBody] = useState(
    `Hi team,\n\nThis is a friendly reminder that ${accountName} currently has $${overdueAr.toLocaleString()} past due (oldest invoice ${oldestDays} days overdue).\n\nPlease let us know expected payment timing or reach out with any questions.\n\nThank you,\nAppgate Collections`,
  );
  const [sent, setSent] = useState(false);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Send reminder</CardTitle>
          <Badge variant="info">{stage}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {sent ? (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            <Check className="h-4 w-4" /> Reminder sent (logged in Activity).
          </div>
        ) : null}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Field label="To">
            <input className={inputCls} defaultValue={accountEmail} />
          </Field>
          <Field label="Template">
            <select className={inputCls} defaultValue="stage-auto">
              <option value="stage-auto">Auto ({stage})</option>
              <option value="friendly">Friendly check-in</option>
              <option value="reminder">Standard reminder</option>
              <option value="final">Final notice</option>
              <option value="demand">Demand letter</option>
            </select>
          </Field>
        </div>
        <Field label="Subject">
          <input className={inputCls} value={subject} onChange={(e) => setSubject(e.target.value)} />
        </Field>
        <Field label="Message">
          <textarea className={`${inputCls} h-40 resize-none`} value={body} onChange={(e) => setBody(e.target.value)} />
        </Field>
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Status: <span className="font-medium text-slate-700">{status}</span></span>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setSent(false)}>Reset</Button>
            <Button size="sm" onClick={() => setSent(true)}>
              <Send className="h-3.5 w-3.5" /> Send reminder
            </Button>
          </div>
        </div>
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
              <option value="shipment">Shipment short / missing</option>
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
              <option value="ops">Operations</option>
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
