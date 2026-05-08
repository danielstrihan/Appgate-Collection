import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/shell/page-header";
import { BackLink } from "@/components/ui/back-link";
import { AccountActionNav } from "@/components/account/account-action-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function PromisePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const account = await prisma.account.findUnique({ where: { id } });
  if (!account) notFound();
  return (
    <div>
      <BackLink fallbackHref={`/accounts/${id}`} />
      <PageHeader
        title={`Log promise to pay — ${account.name}`}
        subtitle="Capture commitment amount, expected date, and customer contact."
        actions={<Link href={`/accounts/${account.id}`}><Button variant="ghost" size="sm">Back to account</Button></Link>}
      />

      <div className="px-8 pt-4"><AccountActionNav accountId={account.id} /></div>      <div className="p-8 max-w-2xl">
        <Card>
          <CardHeader><CardTitle>New promise</CardTitle></CardHeader>
          <CardContent>
            <form className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Amount (USD)</label>
                  <input type="number" defaultValue={account.openBalance ?? 0} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Expected date</label>
                  <input type="date" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Customer contact</label>
                <input type="text" placeholder="Name + email or phone" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Notes</label>
                <textarea rows={4} placeholder="e.g. AP confirmed wire will be sent Tuesday" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div className="flex gap-2 pt-2">
                <Button type="button">Save promise</Button>
                <Link href={`/accounts/${account.id}`}><Button type="button" variant="ghost">Cancel</Button></Link>
              </div>
              <p className="text-xs text-slate-500">Saving will mark the account as <span className="font-medium text-slate-700">Promise to Pay</span> and pause dunning until the expected date.</p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
