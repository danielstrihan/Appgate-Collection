import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/shell/page-header";
import { BackLink } from "@/components/ui/back-link";
import { AccountActionNav } from "@/components/account/account-action-nav";
import { AccountWorkspace } from "@/components/account/account-workspace";
import { AccountInvoicesTable, type AccountInvoiceRow } from "@/components/account/account-invoices-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ContactsCard } from "@/components/account/contacts-card";
import { EinvoicingCard } from "@/components/account/einvoicing-card";
function prettyStage(key: string): string {
  const m: Record<string,string> = {
    "reminder-1": "Reminder 1",
    "reminder-2": "Reminder 2",
    "reminder-3": "Reminder 3",
    "reminder-4": "Reminder 4",
    "reminder-5": "Reminder 5",
    "final-notice": "Final Notice",
    "formal-escalation": "Formal Escalation",
    "legal-demand": "Legal Demand",
    "termination": "Termination",
    "write-off-review": "Write-Off Review",
  };
  return m[key] ?? key;
}


export const dynamic = "force-dynamic";

function fmt(n: number) { return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }); }
function daysOld(d: Date) { return Math.floor((Date.now() - d.getTime()) / 86400000); }

export default async function AccountPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const account = await prisma.account.findUnique({
    where: { id },
    include: {
      billingEntity: true,
      invoices: { orderBy: { dueDate: "asc" } },
      activities: { orderBy: { createdAt: "desc" }, take: 30 },
      emails: { orderBy: { createdAt: "desc" }, take: 20 },
      contacts: { orderBy: [{ isPrimary: "desc" }, { role: "asc" }, { name: "asc" }] },
    },
  });
  if (!account) notFound();
  const einvoiceTasks = account.einvoicePlatform
    ? await prisma.einvoiceTask.findMany({
        where: { invoice: { accountId: id } },
        include: { invoice: { select: { invoiceNum: true, amount: true } } },
        orderBy: { createdAt: "desc" },
        take: 10,
      })
    : [];

  const oldestInvoice = account.invoices.find((i) => (i.status === "Open" || i.status === "Overdue")) ?? account.invoices[0];
  const oldestDays = oldestInvoice ? daysOld(oldestInvoice.dueDate) : 0;

  // Sample sidebar data (would come from real promise/dispute models in Phase 2)
  const samplePromise = account.status === "Promise to Pay" ? { amount: Math.round(account.overdueAr * 0.6), date: "2026-05-08" } : null;
  const sampleDispute = account.status === "In Dispute" ? { reason: "Service issue", owner: account.csRep ?? "CS Owner", target: "2026-05-15" } : null;

  return (
    <div>
      <BackLink fallbackHref="/accounts" />
      <PageHeader
        title={account.name}
        subtitle={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>NS ID {account.nsId ?? "—"}</span><span>•</span>
            <span>SF ID {account.sfId ?? "—"}</span><span>•</span>
            <span>{account.billingEntity?.code ?? "AP-US"} · {account.billingEntity?.name ?? "Appgate US Inc."} · {account.billingEntity?.baseCurrency ?? "USD"} · Net 30</span><span>•</span>
            <span>Finance: <span className="text-slate-700">{account.financeRep ?? "Unassigned"}</span></span><span>•</span>
            <span>CS: <span className="text-slate-700">{account.csRep ?? "Unassigned"}</span></span>
          </span>
        }
        actions={
          <>
            <Link href="/accounts"><Button variant="ghost" size="sm">Back to accounts</Button></Link>
            <Badge variant={account.priority === "Critical" ? "danger" : account.priority === "High" ? "warning" : "info"}>{account.priority}</Badge>
            <Badge variant={account.status === "Current" ? "success" : "warning"}>{account.status}</Badge>
          </>
        }
      />
      <div className="grid grid-cols-1 gap-6 p-8 lg:grid-cols-[1fr_320px]">
        {/* Main column */}
        <div className="space-y-6">
          {/* Action rail */}
          <AccountWorkspace
            accountId={account.id}
            accountName={account.name}
            accountEmail={account.emails?.[0]?.toAddress ?? "ap@" + account.name.toLowerCase().replace(/[^a-z0-9]+/g, "") + ".com"}
            overdueAr={account.overdueAr}
            oldestDays={oldestDays}
            status={account.status}
            invoices={account.invoices.map((i) => ({
              id: i.id,
              invoiceNum: i.invoiceNum,
              amount: i.amount,
              balance: i.balance,
              currency: String(i.currency),
              dueDate: i.dueDate,
              status: i.status,
              agingDays: i.agingDays,
              poNumber: null,
            }))}
            contacts={account.contacts.map((c) => ({
              id: c.id,
              name: c.name,
              role: c.role,
              email: c.email,
              isPrimary: c.isPrimary,
            }))}
            billingEntityName={account.billingEntity?.name ?? null}
            financeRep={account.financeRep ?? null}
            csRep={account.csRep ?? null}
            nsId={account.nsId ?? null}
            sfId={account.sfId ?? null}
            >

          {/* Invoices */}
          <Card>
            <CardHeader><CardTitle className="text-base">Invoices</CardTitle></CardHeader>
            <CardContent className="p-0">
              <AccountInvoicesTable rows={(account.invoices ?? []).slice(0, 25).map((inv) => ({
              id: inv.id,
              invoiceNum: inv.invoiceNum,
            currency: inv.currency,
            amountLocal: inv.amountLocal,
            amountUsd: inv.amountUsd,
              dueDate: inv.dueDate.toISOString().slice(0,10),
              amount: inv.amount,
              balance: inv.balance,
              status: inv.status,
              daysOverdue: daysOld(inv.dueDate),
            }))} />
            </CardContent>
          </Card>

          {/* Activity timeline */}
          <Card>
            <CardHeader><CardTitle className="text-base">Activity</CardTitle></CardHeader>
            <CardContent>
              {account.activities.length === 0 && account.emails.length === 0 ? (
                <p className="text-sm text-slate-400">No activity yet. Send a reminder or add a note to get started.</p>
              ) : (
                <ul className="space-y-3 text-sm">
                  {account.emails.slice(0,5).map((e) => (
            <li key={e.id} className="flex gap-3">
              <span className="mt-0.5 inline-flex h-6 shrink-0 items-center rounded bg-sky-50 px-2 text-[11px] font-medium text-sky-700">EMAIL</span>
              <Link href={`/email-log/${e.id}`} className="flex-1 -mx-2 px-2 py-1 rounded hover:bg-slate-50 group">
                <div className="font-medium text-slate-900 group-hover:text-sky-700">{e.subject}</div>
                <div className="text-slate-500 text-xs">{e.sentTo} · {new Date(e.createdAt).toLocaleString()} · <span className="text-sky-600">View email →</span></div>
              </Link>
            </li>
          ))}
                  {account.activities.slice(0,8).map((a) => (
                    <li key={a.id} className="flex gap-3 group">
              <span className="mt-0.5 inline-flex h-6 shrink-0 items-center rounded bg-slate-100 px-2 text-[11px] font-medium text-slate-600">{(a.type || "NOTE").toUpperCase()}</span>
              <div className="flex-1">
                {a.type?.startsWith("EMAIL") && account.emails?.[0] ? ((() => {
                            const me = account.emails.find((e:any) => Math.abs(new Date(e.createdAt).getTime() - new Date(a.createdAt).getTime()) < 5000) ?? account.emails[0];
                            return (
                              <Link href={`/email-log/${me.id}`} className="block hover:bg-slate-50 -mx-2 px-2 py-1 rounded">
                                <div className="flex items-center gap-2"><div className="text-slate-900 group-hover:underline">{a.summary}</div>{me.stageKey ? <span className="inline-flex items-center text-[10px] uppercase tracking-wide font-semibold rounded bg-emerald-50 text-emerald-700 px-1.5 py-0.5">{prettyStage(me.stageKey)}</span> : null}</div>
                                <div className="text-slate-500 text-xs">{new Date(a.createdAt).toLocaleString()} · <span className="text-sky-600">View email →</span></div>
                              </Link>
                            );
                          })() ) : (
                  <>
                    <div className="text-slate-900">{a.summary}</div>
                    <div className="text-slate-500">{new Date(a.createdAt).toLocaleString()}</div>
                  </>
                )}
              </div>
            </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Contacts */}
          <ContactsCard accountId={account.id} contacts={account.contacts} />
        </AccountWorkspace>
        </div>

        {/* Sticky right column */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Health</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Open balance</span><span className="font-semibold text-slate-900">{fmt(account.totalAr)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Overdue</span><span className="font-semibold text-red-600">{fmt(account.overdueAr)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Oldest invoice</span><span className="text-slate-700">{oldestDays > 0 ? `${oldestDays}d` : "—"}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Last touch</span><span className="text-slate-700">{account.emails[0] ? new Date(account.emails[0].createdAt).toLocaleDateString() : "—"}</span></div>
            </CardContent>
          </Card>

          {account.einvoicePlatform && (
            <EinvoicingCard
              accountId={account.id}
              platform={account.einvoicePlatform}
              requiresPo={account.requiresPo}
              tasks={einvoiceTasks.map((t) => ({
                id: t.id,
                platform: t.platform,
                poNumber: t.poNumber,
                poApproved: t.poApproved,
                status: t.status,
                invoice: { invoiceNum: t.invoice.invoiceNum, amount: t.invoice.amount },
              }))}
            />
          )}

          {samplePromise && (
            <Card>
              <CardHeader><CardTitle className="text-base">Active promise</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Amount</span><span className="font-semibold text-slate-900">{fmt(samplePromise.amount)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Expected</span><span className="text-slate-700">{samplePromise.date}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Status</span><Badge variant="info">Active</Badge></div>
              </CardContent>
            </Card>
          )}

          {sampleDispute && (
            <Card>
              <CardHeader><CardTitle className="text-base">Open dispute</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Reason</span><span className="text-slate-700">{sampleDispute.reason}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Owner</span><span className="text-slate-700">{sampleDispute.owner}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Target</span><span className="text-slate-700">{sampleDispute.target}</span></div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle className="text-base">Owners</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Finance</span>{account.financeRep ? <span className="text-slate-900 font-medium">{account.financeRep}</span> : <span className="text-slate-400 italic">Unassigned</span>}</div>
              <div className="flex justify-between"><span className="text-slate-500">CS</span>{account.csRep ? <span className="text-slate-900 font-medium">{account.csRep}</span> : <span className="text-slate-400 italic">Unassigned</span>}</div>
              <div className="flex justify-between"><span className="text-slate-500">Sales</span>{account.salesRep ? <span className="text-slate-900 font-medium">{account.salesRep}</span> : <span className="text-slate-400 italic">Unassigned</span>}</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
