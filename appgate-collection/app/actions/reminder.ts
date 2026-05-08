"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function sendReminderAction(formData: FormData) {
  const accountId = String(formData.get("accountId") || "");
  const subject = String(formData.get("subject") || "");
  const body = String(formData.get("body") || "");
  const sentTo = String(formData.get("sentTo") || "");
  const stage = String(formData.get("stage") || "");
  const sentBy = String(formData.get("sentBy") || "Brooke Patel");
  const templateKey = String(formData.get("templateKey") || "");
  const invoiceNos = String(formData.get("invoiceNos") || "");

  if (!accountId || !subject || !body) {
    throw new Error("Missing required fields");
  }

  await prisma.emailLog.create({
    data: {
      accountId,
      subject,
      body,
      sentTo,
      sentBy,
      status: "Sent",
      stageKey: templateKey || null,
      invoiceNo: invoiceNos || null,
    },
  });

  await prisma.activity.create({
    data: {
      accountId,
      type: "email_sent",
      note: `Sent ${stage}: ${subject}`,
      createdBy: sentBy,
    },
  });

  revalidatePath(`/accounts/${accountId}`);
  revalidatePath("/email-log");
  redirect(`/accounts/${accountId}?sent=1`);
}
