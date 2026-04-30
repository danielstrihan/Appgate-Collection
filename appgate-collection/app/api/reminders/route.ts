import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  const form = await req.formData();
  const accountId = String(form.get("accountId") || "");
  const subject = String(form.get("subject") || "");
  const body = String(form.get("body") || "");
  const sentTo = String(form.get("sentTo") || "");
  const stage = String(form.get("stage") || "");
  const sentBy = String(form.get("sentBy") || "Brooke Patel");

  if (!accountId || !subject || !body) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  await prisma.emailLog.create({
    data: { accountId, subject, body, sentTo, sentBy, status: "Sent" },
  });
  await prisma.activity.create({
    data: {
      accountId,
      type: "email_sent",
      note: `Sent ${stage}: ${subject}`,
      createdBy: sentBy,
    },
  });

  // Use referer to compute redirect so the public proxy host is preserved
  const referer = req.headers.get("referer") || req.url;
  const redirectTo = new URL(`/accounts/${accountId}?sent=1`, referer);
  return NextResponse.redirect(redirectTo, 303);
}
