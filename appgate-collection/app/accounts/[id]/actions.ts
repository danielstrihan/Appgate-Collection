"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";

export async function createContact(formData: FormData) {
  const accountId = String(formData.get("accountId") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const role = String(formData.get("role") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const isPrimary = formData.get("isPrimary") === "on";
  if (!accountId || !name || !role) return;
  if (isPrimary) {
    await prisma.contact.updateMany({ where: { accountId }, data: { isPrimary: false } });
  }
  await prisma.contact.create({
    data: {
      accountId,
      name,
      role,
      email: email || null,
      phone: phone || null,
      isPrimary,
    },
  });
  revalidatePath(`/accounts/${accountId}`);
}

export async function deleteContact(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const accountId = String(formData.get("accountId") ?? "");
  if (!id) return;
  await prisma.contact.delete({ where: { id } });
  revalidatePath(`/accounts/${accountId}`);
}

export async function setPrimaryContact(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const accountId = String(formData.get("accountId") ?? "");
  if (!id || !accountId) return;
  await prisma.contact.updateMany({ where: { accountId }, data: { isPrimary: false } });
  await prisma.contact.update({ where: { id }, data: { isPrimary: true } });
  revalidatePath(`/accounts/${accountId}`);
}

export async function updatePoNumber(formData: FormData) {
  const taskId = String(formData.get("taskId") ?? "");
  const accountId = String(formData.get("accountId") ?? "");
  const poNumber = String(formData.get("poNumber") ?? "").trim();
  const poApproved = formData.get("poApproved") === "on";
  if (!taskId) return;
  await prisma.einvoiceTask.update({
    where: { id: taskId },
    data: {
      poNumber: poNumber || null,
      poApproved,
      status: poApproved ? "PO Approved" : poNumber ? "PO Received" : "Pending PO",
    },
  });
  revalidatePath(`/accounts/${accountId}`);
}
