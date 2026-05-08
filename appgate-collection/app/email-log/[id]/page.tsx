import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/shell/page-header";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function EmailDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const email = await prisma.emailLog.findUnique({
    where: { id },
    include: { account: true },
  });
  if (!email) notFound();
  const direction = email.sentBy?.includes("@appgate") || email.status === "Sent" ? "Outbound" : "Inbound";
  const variant = direction === "Outbound" ? "info" : "success";
  return (
    <div>
      <BackLink fallbackHref="/email-log" />
      <PageHeader
        title={email.subject || "(no subject)"}
        subtitle={`${direction} · ${new Date(email.createdAt).toLocaleString()}`}
        actions={
          <div className="flex gap-2">
            <Link href="/email-log"><Button variant="ghost" size="sm">Back to email log</Button></Link>
            {email.account && (
              <Link href={`/accounts/${email.account.id}`}><Button variant="secondary" size="sm">Open account</Button></Link>
            )}
          </div>
        }
      />
      <div className="p-8 max-w-3xl">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{email.subject || "(no subject)"}</CardTitle>
              <Badge variant={variant}>{direction}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-[120px_1fr] gap-y-2 text-sm border-b border-slate-100 pb-4 mb-4">
              <dt className="text-slate-500">From</dt><dd className="text-slate-900">{email.sentBy}</dd>
              <dt className="text-slate-500">To</dt><dd className="text-slate-900">{email.sentTo}</dd>
              <dt className="text-slate-500">Account</dt><dd className="text-slate-900">{email.account ? <Link href={`/accounts/${email.account.id}`} className="text-sky-600 hover:underline">{email.account.name}</Link> : "—"}</dd>
              <dt className="text-slate-500">Status</dt><dd><Badge variant="muted">{email.status}</Badge></dd>
              <dt className="text-slate-500">Sent at</dt><dd className="text-slate-700">{new Date(email.createdAt).toLocaleString()}</dd>
            </dl>
            <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 leading-relaxed">{email.body}</pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
