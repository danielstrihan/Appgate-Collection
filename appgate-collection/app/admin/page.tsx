import { PageHeader } from "@/components/shell/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Page() {
  return (
    <div>
      <PageHeader title="Admin" subtitle="Workspace administration and access control" />
      <div className="p-8"><div className="grid grid-cols-1 gap-4 md:grid-cols-3 max-w-5xl">
        {[
          {t:'Users & Roles',d:'Finance, CS, Sales, Legal, Exec'},
          {t:'Entities',d:'Multi-entity AR scoping'},
          {t:'Currencies',d:'Enabled currencies and FX'},
          {t:'Dispute Reasons',d:'Canonical reason codes'},
          {t:'Escalation Rules',d:'Auto-escalation thresholds'},
          {t:'Audit Log',d:'All actions, filterable'},
        ].map((s)=>(
          <Card key={s.t}><CardHeader><CardTitle className="text-base">{s.t}</CardTitle></CardHeader><CardContent className="text-sm text-slate-500">{s.d}</CardContent></Card>
        ))}
      </div></div>
    </div>
  );
}
