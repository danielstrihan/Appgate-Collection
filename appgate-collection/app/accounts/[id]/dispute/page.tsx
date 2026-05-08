import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/shell/page-header";
import { BackLink } from "@/components/ui/back-link";
import { AccountActionNav } from "@/components/account/account-action-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DisputePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const account = await prisma.account.findUnique({ where: { id }, include: { invoices: true } });
  if (!account) notFound();
  return (
    <div>
      <BackLink fallbackHref={`/accounts/${id}`} />
      <PageHeader
        title={`Open dispute — ${account.name}`}
        subtitle="Pause dunning while finance investigates."
        actions={<Link href={`/accounts/${account.id}`}><Button variant="ghost" size="sm">Back to account</Button></Link>}
      />

      <div className="px-8 pt-4"><AccountActionNav accountId={account.id} /></div>      <div className="p-8 max-w-2xl">
        <Card>
          <CardHeader><CardTitle>New dispute</CardTitle></CardHeader>
          <CardContent>
            <form className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Disputed invoice</label>
                <select className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                  {account.invoices.map((inv) => (
                    <option key={inv.id} value={inv.id}>{inv.invoiceNum} — ${inv.balance.toFixed(2)}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Reason</label>
                  <select className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                    <option>Pricing discrepancy</option>
                    <option>Damaged / short ship</option>
                    <option>Service issue</option>
                    <option>Duplicate billing</option>
                    <option>Wrong PO</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Expected resolution date</label>
                  <input type="date" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Details</label>
                <textarea rows={4} placeholder="What did the customer dispute? Include AP contact name + email." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div className="flex gap-2">
                <Button type="button">Open dispute</Button>
                <Link href={`/accounts/${account.id}`}><Button type="button" variant="ghost">Cancel</Button></Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
