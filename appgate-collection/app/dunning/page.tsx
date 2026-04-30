import { PageHeader, todayLabel } from '@/components/shell/page-header';
import { DUNNING_STAGES, PAUSE_CONDITIONS, SEGMENT_RULES, DISPUTE_SLA, phaseColor } from '@/lib/dunning';

export default function DunningPage() {
  return (
    <div className="p-8">
        <PageHeader title="Dunning playbook" subtitle="Canonical 9-stage workflow — timing, owners, channels, escalation, pause logic" />

        <section className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-semibold tracking-tight text-slate-900">Dunning stages</h2>
            <div className="text-xs text-slate-500">{DUNNING_STAGES.length} stages • {todayLabel()}</div>
          </div>
          <div className="divide-y divide-slate-100">
            {DUNNING_STAGES.map((s) => (
              <div key={s.key} className="px-6 py-5">
                <div className="flex flex-wrap items-baseline gap-3">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">{s.order}</div>
                  <h3 className="text-base font-semibold tracking-tight text-slate-900">{s.label}</h3>
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${phaseColor(s.phase)}`}>{s.phase}</span>
                  <span className="text-xs text-slate-500">Day {s.dayOffset >= 0 ? '+' : ''}{s.dayOffset}</span>
                  <span className="text-xs text-slate-500">•</span>
                  <span className="text-xs text-slate-500">{s.tone}</span>
                </div>
                <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-sm md:grid-cols-2">
                  <div><span className="text-xs uppercase tracking-wide text-slate-500">Owner</span><div className="text-slate-700">{s.owner}</div></div>
                  <div><span className="text-xs uppercase tracking-wide text-slate-500">Channel</span><div className="text-slate-700">{s.channel}</div></div>
                  <div><span className="text-xs uppercase tracking-wide text-slate-500">Service impact</span><div className="text-slate-700">{s.serviceImpact}</div></div>
                  <div><span className="text-xs uppercase tracking-wide text-slate-500">Internal escalation</span><div className="text-slate-700 whitespace-pre-line">{s.internalEscalation}</div></div>
                  <div className="md:col-span-2"><span className="text-xs uppercase tracking-wide text-slate-500">Pause conditions</span><div className="text-slate-700">{s.pauseConditions}</div></div>
                  <div className="md:col-span-2"><span className="text-xs uppercase tracking-wide text-slate-500">Attachments</span><div className="text-slate-700">{s.attachments}</div></div>
                </div>
                <details className="mt-3 group">
                  <summary className="cursor-pointer text-xs font-medium text-emerald-700 hover:text-emerald-800">View email template</summary>
                  <pre className="mt-2 max-h-64 overflow-auto rounded-md border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700 whitespace-pre-wrap">{s.template}</pre>
                </details>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold tracking-tight text-slate-900">Pause conditions</h2>
            <p className="mt-1 text-sm text-slate-500">When dunning is paused, by whom, and for how long.</p>
            <table className="mt-4 w-full text-sm">
              <thead><tr className="text-left text-xs uppercase tracking-wide text-slate-500"><th className="pb-2">Condition</th><th className="pb-2">Max duration</th><th className="pb-2">Approval</th></tr></thead>
              <tbody>
                {PAUSE_CONDITIONS.map((p) => (
                  <tr key={p.condition} className="border-t border-slate-100 align-top">
                    <td className="py-2 font-medium text-slate-700">{p.condition}</td>
                    <td className="py-2 text-slate-700">{p.maxDuration}</td>
                    <td className="py-2 text-slate-700">{p.approval}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-semibold tracking-tight text-slate-900">Dispute SLA</h2>
              <dl className="mt-3 grid grid-cols-1 gap-2 text-sm">
                <div><dt className="text-xs uppercase tracking-wide text-slate-500">Trigger</dt><dd className="text-slate-700">{DISPUTE_SLA.trigger}</dd></div>
                <div><dt className="text-xs uppercase tracking-wide text-slate-500">Dunning impact</dt><dd className="text-slate-700">{DISPUTE_SLA.dunningImpact}</dd></div>
                <div><dt className="text-xs uppercase tracking-wide text-slate-500">SLA</dt><dd className="text-slate-700">{DISPUTE_SLA.sla}</dd></div>
                <div><dt className="text-xs uppercase tracking-wide text-slate-500">Owner</dt><dd className="text-slate-700">{DISPUTE_SLA.owner}</dd></div>
              </dl>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-semibold tracking-tight text-slate-900">Segment-specific rules</h2>
              <ul className="mt-3 space-y-3 text-sm">
                {SEGMENT_RULES.map((r) => (
                  <li key={r.rule}><span className="font-medium text-slate-700">{r.rule}.</span> <span className="text-slate-600">{r.details}</span></li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
  );
}
