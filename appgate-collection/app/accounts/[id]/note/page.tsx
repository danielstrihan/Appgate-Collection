import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/shell/page-header";
import { BackLink } from "@/components/ui/back-link";
import { AccountActionNav } from "@/components/account/account-action-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function NotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const account = await prisma.account.findUnique({ where: { id } });
  if (!account) notFound();
  return (
    <div>
      <BackLink fallbackHref={`/accounts/${id}`} />
      <PageHeader
        title={`Add internal note — ${account.name}`}
        subtitle="Internal-only. Not sent to the customer."
        actions={<Link href={`/accounts/${account.id}`}><Button variant="ghost" size="sm">Back to account</Button></Link>}
      />

      <div className="px-8 pt-4"><AccountActionNav accountId={account.id} /></div>      <div className="p-8 max-w-2xl">
        <Card>
          <CardHeader><CardTitle>New note</CardTitle></CardHeader>
          <CardContent>
            <form className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Visibility</label>
                <select className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                  <option>Internal — finance only</option>
                  <option>Internal — visible to CS rep</option>
                  <option>Internal — visible to sales rep</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Note</label>
                <textarea rows={6} placeholder="Spoke with AP. They confirmed PO mismatch on INV-1003 — sales is fixing." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div className="flex gap-2">
                <Button type="button">Save note</Button>
                <Link href={`/accounts/${account.id}`}><Button type="button" variant="ghost">Cancel</Button></Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
