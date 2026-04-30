import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { updatePoNumber } from "@/app/accounts/[id]/actions";

type Task = {
  id: string;
  platform: string;
  poNumber: string | null;
  poApproved: boolean;
  status: string;
  invoice: { invoiceNum: string; amount: number };
};

function fmt(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

export function EinvoicingCard({
  accountId,
  platform,
  requiresPo,
  tasks,
}: {
  accountId: string;
  platform: string;
  requiresPo: boolean;
  tasks: Task[];
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">E-invoicing</CardTitle>
        <Badge variant="info">{platform}</Badge>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-slate-500">Platform</span>
          <span className="text-slate-900 font-medium">{platform}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">PO required</span>
          <span className="text-slate-900">{requiresPo ? "Yes" : "No"}</span>
        </div>
        {tasks.length === 0 ? (
          <p className="text-xs text-slate-400 italic">No invoice tasks yet. Tasks appear when invoices are queued for upload.</p>
        ) : (
          <div className="space-y-2 pt-1">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Invoice tasks</div>
            <ul className="space-y-2">
              {tasks.map((t) => (
                <li key={t.id} className="rounded-lg border border-slate-200 px-3 py-2 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-900">{t.invoice.invoiceNum}</span>
                    <span className="text-slate-500">{fmt(t.invoice.amount)}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Status</span>
                    <Badge variant={t.poApproved ? "success" : t.poNumber ? "info" : "warning"}>
                      {t.status}
                    </Badge>
                  </div>
                  {requiresPo && (
                    <form action={updatePoNumber} className="flex items-center gap-2 pt-1">
                      <input type="hidden" name="taskId" value={t.id} />
                      <input type="hidden" name="accountId" value={accountId} />
                      <input
                        name="poNumber"
                        defaultValue={t.poNumber ?? ""}
                        placeholder="PO number"
                        className="flex-1 min-w-0 rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                      <label className="flex items-center gap-1 text-[11px] text-slate-600 whitespace-nowrap">
                        <input type="checkbox" name="poApproved" defaultChecked={t.poApproved} />
                        Approved
                      </label>
                      <button type="submit" className="rounded bg-slate-900 px-2 py-1 text-[11px] font-medium text-white hover:bg-slate-800">
                        Save
                      </button>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
