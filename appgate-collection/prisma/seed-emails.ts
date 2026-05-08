import { PrismaClient } from "@prisma/client";
import { DUNNING_STAGES, suggestStage } from "../lib/dunning";

const prisma = new PrismaClient();

function fmt(n: number): string {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

function renderTemplate(tpl: string, vars: Record<string, string>): string {
  let out = tpl;
  for (const [k, v] of Object.entries(vars)) {
    out = out.split(`[${k}]`).join(v);
  }
  return out;
}

async function main() {
  console.log("\u2192 Wiping existing EmailLog records...");
  await prisma.emailLog.deleteMany();

  const accounts = await prisma.account.findMany({
    include: {
      invoices: { where: { status: { not: "Paid" } }, orderBy: { dueDate: "asc" } },
      contacts: { orderBy: [{ isPrimary: "desc" }, { name: "asc" }] },
    },
  });

  const now = new Date();
  let created = 0;

  for (const a of accounts) {
    const primary = a.contacts.find((c) => c.email) ?? a.contacts[0];
    const toEmail = primary?.email ?? `ap@${a.name.toLowerCase().replace(/[^a-z0-9]+/g, "")}.com`;
    const recipientName = primary?.name ?? "Accounts Payable Team";
    const sender = a.financeRep ?? "Daniel Strihan";

    for (const inv of a.invoices) {
      const due = new Date(inv.dueDate);
      const daysPastDue = Math.floor((now.getTime() - due.getTime()) / 86_400_000);
      // Only generate a touchpoint history if the invoice has reached at least the first reminder
      const eligible = DUNNING_STAGES.filter((s) => daysPastDue >= s.dayOffset);
      if (eligible.length === 0) continue;
      // Skip the absolute earliest "Pre-Due" reminder for invoices already deeply overdue (cleaner history)
      const recent = eligible.slice(-Math.min(3, eligible.length));

      for (const stage of recent) {
        const sentAt = new Date(due.getTime() + stage.dayOffset * 86_400_000);
        if (sentAt > now) continue;
        const amount = (inv as any).amount?.toString?.() ?? String(inv.amount);
        const body = renderTemplate(stage.template, {
          Name: recipientName,
          "#": inv.invoiceNum ?? inv.id,
          amount: fmt(Number(amount)),
          "due date": due.toLocaleDateString("en-US"),
          "PO#": (inv as any).poNumber ?? "\u2014",
          "Bank Name": "Wells Fargo",
          "Company Legal Name": "Appgate Inc.",
          "Account #": "****4521",
          "Routing #": "121000248",
          "SWIFT Code": "WFBIUS6S",
          "ID": inv.invoiceNum ?? inv.id,
        });
        const subject = `${stage.label} \u2014 Invoice ${inv.invoiceNum ?? inv.id}${daysPastDue > 0 ? ` (${daysPastDue}d overdue)` : ""}`;
        await prisma.emailLog.create({
          data: {
            accountId: a.id,
            subject,
            body,
            sentTo: toEmail,
            sentBy: sender,
            status: "Sent",
            stageKey: stage.key,
            invoiceNo: inv.invoiceNum ?? null,
            createdAt: sentAt,
          },
        });
        created++;
      }
    }
  }
  console.log(`\u2713 Created ${created} EmailLog rows across ${accounts.length} accounts`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
