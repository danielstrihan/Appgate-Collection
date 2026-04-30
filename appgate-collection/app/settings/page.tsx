import { PageHeader } from "@/components/shell/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Page() {
  return (
    <div>
      <PageHeader title="Settings" subtitle="Workspace and personal preferences" />
      <div className="p-8"><div className="grid grid-cols-1 gap-4 md:grid-cols-2 max-w-4xl">
        {[
          {t:'Notifications',d:'Email digest, in-app alerts, SLA breach pings'},
          {t:'Dunning Templates',d:'Reminder copy and cadence'},
          {t:'Saved Views',d:'Personal queue presets'},
          {t:'Integrations',d:'NetSuite, Salesforce, Stripe, Zendesk'},
          {t:'Currency & FX',d:'Base currency and FX source'},
          {t:'Profile',d:'Name, role, avatar, signature'},
        ].map((s)=>(
          <Card key={s.t}><CardHeader><CardTitle className="text-base">{s.t}</CardTitle></CardHeader><CardContent className="text-sm text-slate-500">{s.d}</CardContent></Card>
        ))}
      </div></div>
    </div>
  );
}
