import { PageHeader, todayLabel } from '@/components/shell/page-header';
import { BackLink } from "@/components/ui/back-link";
import { prisma } from '@/lib/db';
import { suggestStage, DUNNING_STAGES, phaseColor } from '@/lib/dunning';
import Link from 'next/link';
import { ChevronLeft, Mail, AlertTriangle, Users } from 'lucide-react';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

export default async function ReminderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const account = await prisma.account.findUnique({
    where: { id },
    include: {
      invoices: { where: { balance: { gt: 0 } }, orderBy: { dueDate: 'asc' }, include: { einvoiceTask: true } },
      contacts: { orderBy: [{ isPrimary: 'desc' }, { role: 'asc' }, { name: 'asc' }] },

    },
  });
  if (!account) notFound();

  // pick the most overdue invoice as anchor
  const oldest = account.invoices.reduce<typeof account.invoices[0] | null>((m, i) => {
    if (!m) return i;
    return i.agingDays > m.agingDays ? i : m;
  }, null);
  const dpd = oldest?.agingDays ?? 0;
  const stage = suggestStage(dpd);

  const filled = stage.template
    .replaceAll('[Name]', account.name)
    .replaceAll('[#]', oldest?.invoiceNum ?? '—')
    .replaceAll('[amount]', oldest ? fmt(oldest.balance) : fmt(account.overdueAr ?? 0))
    .replaceAll('[date]', oldest ? oldest.dueDate.toISOString().slice(0, 10) : '—')
    .replaceAll('[due date]', oldest ? oldest.dueDate.toISOString().slice(0, 10) : '—')
    .replaceAll('[X]', String(dpd))
    .replaceAll('[ID]', account.nsId ?? account.id)
    .replaceAll('[PO#]', '—')
    .replaceAll('[CSM Name]', account.csRep ?? 'CSM');

  return (
    <div className="p-8">
        <Link href={`/accounts/${account.id}`} className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-700"><ChevronLeft className="h-3.5 w-3.5" />Back to account</Link>
        <BackLink fallbackHref={`/accounts/${id}`} />
        <PageHeader title={`Send reminder — ${account.name}`} subtitle={todayLabel()} />

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <section className="lg:col-span-2 space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Recommended stage</span>
                <h2 className="text-lg font-semibold tracking-tight text-slate-900">{stage.label}</h2>
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${phaseColor(stage.phase)}`}>{stage.phase}</span>
                <span className="text-xs text-slate-500">Day {stage.dayOffset >= 0 ? '+' : ''}{stage.dayOffset} • {dpd}d past due</span>
              </div>
              <p className="mt-2 text-sm text-slate-600">{stage.tone}. {stage.serviceImpact}</p>
              {(() => {
                const pendingPo = account.requiresPo ? account.invoices.map((i) => i.einvoiceTask).filter((t): t is NonNullable<typeof t> => !!t && !t.poNumber) : [];
                if (pendingPo.length === 0) return null;
                return (
                  <div className="mt-4 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                    <div className="font-semibold">PO required before this reminder is actionable</div>
                    <div className="mt-1">{account.einvoicePlatform ?? 'The customer\'s e-invoicing platform'} requires a PO on {pendingPo.length} invoice{pendingPo.length === 1 ? '' : 's'}. Add the PO number on the account page before sending.</div>
                  </div>
                );
              })()}
              <form className="mt-5 space-y-4" action="/api/reminders" method="post">
        <input type="hidden" name="accountId" value={account.id} />
        <input type="hidden" name="stage" value={stage.id} />
        <input type="hidden" name="sentBy" value={"Brooke Patel"} />
                <div className="grid grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-xs font-medium text-slate-600">Stage</span>
                    <select defaultValue={stage.key} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm">
                      {DUNNING_STAGES.map((s) => (
                        <option key={s.key} value={s.key}>{s.label} — day {s.dayOffset >= 0 ? '+' : ''}{s.dayOffset}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium text-slate-600">To</span>
                    {account.contacts.filter((c) => c.email).length > 0 ? (
                      <select name="sentTo" defaultValue={account.contacts.find((c) => c.isPrimary && c.email)?.email ?? account.contacts.find((c) => c.email)?.email ?? ""} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm">
                        {Array.from(new Set(account.contacts.filter((c) => c.email).map((c) => c.role))).map((role) => (
                          <optgroup key={role} label={role}>
                            {account.contacts.filter((c) => c.email && c.role === role).map((c) => (
                              <option key={c.id} value={c.email!}>{c.name}{c.isPrimary ? ' ★' : ''} — {c.email}</option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    ) : (
                      <input type="email" name="sentTo" defaultValue={`ap@${account.name.toLowerCase().replace(/\s+/g, '')}.com`} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm" />
                    )}
                    <span className="mt-1 block text-[11px] text-slate-500">{account.contacts.filter((c) => c.email).length > 0 ? `${account.contacts.filter((c) => c.email).length} contact${account.contacts.filter((c) => c.email).length === 1 ? '' : 's'} on file` : 'No contacts on file — add some on the account page.'}</span>
                  </label>
                </div>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">Subject</span>
                  <input type="text" name="subject" defaultValue={`${stage.label}: invoice ${oldest?.invoiceNum ?? ''} — ${account.name}`} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm" />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">Body</span>
                  <textarea rows={18} name="body" defaultValue={filled} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs leading-relaxed" />
                </label>
                <div className="flex items-center justify-between">
                  <div className="text-xs text-slate-500">Attachments will be auto-pulled per stage policy: {stage.attachments}</div>
                  <div className="flex gap-2">
                    <button type="button" className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Save draft</button>
                    <button type="submit" className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"><Mail className="h-3.5 w-3.5" />Send</button>
                  </div>
                </div>
              </form>
            </div>
          </section>

          <aside className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900"><Users className="h-4 w-4 text-slate-500" />Internal escalation</div>
              <p className="mt-2 text-xs text-slate-600 whitespace-pre-line">{stage.internalEscalation}</p>
              <div className="mt-3 text-xs text-slate-500">CC customer: {stage.ccCustomer}</div>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-900"><AlertTriangle className="h-4 w-4" />Pause if</div>
              <p className="mt-2 text-xs text-amber-800">{stage.pauseConditions}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-sm font-semibold text-slate-900">Account context</div>
              <dl className="mt-3 space-y-1.5 text-xs">
                <div className="flex justify-between"><dt className="text-slate-500">Status</dt><dd className="font-medium text-slate-700">{account.status}</dd></div>
                <div className="flex justify-between"><dt className="text-slate-500">Priority</dt><dd className="font-medium text-slate-700">{account.priority}</dd></div>
                <div className="flex justify-between"><dt className="text-slate-500">Total AR</dt><dd className="font-medium tabular-nums text-slate-700">{fmt(account.totalAr)}</dd></div>
                <div className="flex justify-between"><dt className="text-slate-500">Overdue</dt><dd className="font-medium tabular-nums text-rose-700">{fmt(account.overdueAr)}</dd></div>
                <div className="flex justify-between"><dt className="text-slate-500">Finance Rep</dt><dd className="font-medium text-slate-700">{account.financeRep ?? 'Unassigned'}</dd></div>
                <div className="flex justify-between"><dt className="text-slate-500">CS Rep</dt><dd className="font-medium text-slate-700">{account.csRep ?? 'Unassigned'}</dd></div>
              </dl>
            </div>
          </aside>
        </div>
      </div>
  );
}
