import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// Realistic enrichment data keyed by account name.
// Some customers have only 1 contact; others have 3-4 across roles.
type Enrichment = {
  salesRep: string;
  einvoicePlatform?: string | null;
  requiresPo?: boolean;
  contacts: { name: string; role: string; email?: string; phone?: string; isPrimary?: boolean; notes?: string }[];
};

const DATA: Record<string, Enrichment> = {
  "Helios Manufacturing": {
    salesRep: "Jordan Webb",
    einvoicePlatform: "Ariba",
    requiresPo: true,
    contacts: [
      { name: "Maya Lopez", role: "AP", email: "ap@helios-mfg.com", phone: "+1 415 555 0101", isPrimary: true },
      { name: "Steven Park", role: "Controller", email: "steven.park@helios-mfg.com", phone: "+1 415 555 0102" },
      { name: "Rita Goyal", role: "Procurement", email: "procurement@helios-mfg.com", notes: "Manages Ariba PO approvals" },
    ],
  },
  "Stellar Foods Co": {
    salesRep: "Jordan Webb",
    contacts: [
      { name: "Lin Zhao", role: "AP", email: "accountspayable@stellarfoods.co", isPrimary: true },
      { name: "David Kim", role: "CFO", email: "david.kim@stellarfoods.co", phone: "+1 312 555 0210" },
    ],
  },
  "BluePeak Health": {
    salesRep: "Priya Shah",
    contacts: [
      { name: "Angela Reyes", role: "AP", email: "ap@bluepeakhealth.org", phone: "+1 617 555 0322", isPrimary: true },
    ],
  },
  "Vantage Robotics": {
    salesRep: "Priya Shah",
    einvoicePlatform: "Coupa",
    requiresPo: true,
    contacts: [
      { name: "Tom Becker", role: "AP", email: "ap@vantage-robotics.com", isPrimary: true },
      { name: "Nora Patel", role: "VP Finance", email: "nora.patel@vantage-robotics.com", phone: "+1 408 555 0144" },
      { name: "Buyer Desk", role: "Procurement", email: "buyers@vantage-robotics.com", notes: "Coupa PO approvals route here" },
    ],
  },
  "Cascade Energy": {
    salesRep: "Marcus Lee",
    contacts: [
      { name: "Hannah Olsen", role: "AP", email: "ap@cascade-energy.com", phone: "+1 503 555 0190", isPrimary: true },
      { name: "Ravi Suresh", role: "Controller", email: "ravi.s@cascade-energy.com" },
    ],
  },
  "Pinecrest Apparel": {
    salesRep: "Marcus Lee",
    contacts: [
      { name: "Sara Quinn", role: "AP", email: "sara.quinn@pinecrestapparel.com", isPrimary: true },
    ],
  },
  "Riverstone Capital": {
    salesRep: "Jordan Webb",
    contacts: [
      { name: "Marco Bianchi", role: "AP", email: "ap@riverstone-cap.com", isPrimary: true },
      { name: "Helen Cho", role: "Operations", email: "helen.cho@riverstone-cap.com", phone: "+1 212 555 0411" },
    ],
  },
  "Crescent Pharma": {
    salesRep: "Priya Shah",
    contacts: [
      { name: "Yusuf Rahman", role: "AP", email: "ap@crescent-pharma.com", isPrimary: true },
      { name: "Elena Marsh", role: "CFO", email: "elena.marsh@crescent-pharma.com", phone: "+1 858 555 0277" },
    ],
  },
  "GreenTree Builders": {
    salesRep: "Marcus Lee",
    contacts: [
      { name: "Pat Donovan", role: "AP", email: "ap@greentree-builders.com", phone: "+1 720 555 0188", isPrimary: true },
    ],
  },
  "Polaris Tech": {
    salesRep: "Jordan Webb",
    contacts: [
      { name: "Wei Chen", role: "AP", email: "ap@polaris-tech.io", isPrimary: true },
      { name: "Jess Whitlock", role: "Executive", email: "jess@polaris-tech.io", notes: "Escalation contact only" },
    ],
  },
  "Quantum Optics": {
    salesRep: "Marcus Lee",
    contacts: [
      { name: "Iris Tanaka", role: "AP", email: "ap@quantum-optics.com", isPrimary: true },
    ],
  },
  "Bayside Brewing": {
    salesRep: "Priya Shah",
    contacts: [
      { name: "Owen Walsh", role: "AP", email: "owen@baysidebrew.com", phone: "+1 510 555 0166", isPrimary: true },
    ],
  },
};

async function main() {
  // Clean any prior contacts/einvoice tasks (re-runnable)
  await prisma.einvoiceTask.deleteMany();
  await prisma.contact.deleteMany();

  const accounts = await prisma.account.findMany({ include: { invoices: true } });
  let updated = 0, contacts = 0, tasks = 0;

  for (const acc of accounts) {
    const enrich = DATA[acc.name];
    if (!enrich) {
      console.log(`  (no enrichment for: ${acc.name})`);
      continue;
    }
    await prisma.account.update({
      where: { id: acc.id },
      data: {
        salesRep: enrich.salesRep,
        einvoicePlatform: enrich.einvoicePlatform ?? null,
        requiresPo: enrich.requiresPo ?? false,
      },
    });
    updated++;

    for (const c of enrich.contacts) {
      await prisma.contact.create({ data: { accountId: acc.id, ...c } });
      contacts++;
    }

    if (enrich.requiresPo && enrich.einvoicePlatform) {
      for (const inv of acc.invoices) {
        await prisma.einvoiceTask.create({
          data: {
            invoiceId: inv.id,
            platform: enrich.einvoicePlatform,
            status: "Pending PO",
          },
        });
        tasks++;
      }
    }
  }

  console.log(`\u2713 Updated ${updated} accounts, created ${contacts} contacts and ${tasks} e-invoice tasks.`);
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
