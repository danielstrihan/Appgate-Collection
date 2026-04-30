import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function daysAgo(d: number): Date {
  return new Date(Date.now() - d * 24 * 60 * 60 * 1000);
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

async function main() {
  console.log("\u2192 Clearing existing data\u2026");
  await prisma.emailLog.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  console.log("\u2192 Seeding finance reps\u2026");
  const repNames = [
    { name: "Avery Chen",    email: "avery.chen@appgate.com" },
    { name: "Brooke Patel",  email: "brooke.patel@appgate.com" },
    { name: "Carlos Mendez", email: "carlos.mendez@appgate.com" },
    { name: "Dana Okafor",   email: "dana.okafor@appgate.com" },
    { name: "Elliot Park",   email: "elliot.park@appgate.com" },
  ];
  await prisma.user.createMany({
    data: repNames.map((r) => ({ ...r, role: "finance_rep" })),
  });

  console.log("\u2192 Seeding accounts + invoices\u2026");
  type Seed = {
    name: string;
    status: string;
    priority: string;
    rep: string | null;
    csRep?: string | null;
    invoices: { num: string; amount: number; daysFromDue: number; status?: string }[];
  };

  const accountSeeds: Seed[] = [
    {
      name: "Northwind Logistics",
      status: "Legal", priority: "Critical", rep: "Avery Chen",
      invoices: [
        { num: "INV-1001", amount: 48200, daysFromDue: 142 },
        { num: "INV-1002", amount: 22150, daysFromDue: 110 },
        { num: "INV-1003", amount: 9800,  daysFromDue: 95 },
      ],
    },
    {
      name: "Helios Manufacturing",
      status: "Promise to Pay", priority: "Critical", rep: "Brooke Patel",
      invoices: [
        { num: "INV-1010", amount: 31500, daysFromDue: 78 },
        { num: "INV-1011", amount: 18000, daysFromDue: 64 },
      ],
    },
    {
      name: "Stellar Foods Co",
      status: "In Dispute", priority: "High", rep: "Carlos Mendez",
      invoices: [
        { num: "INV-1020", amount: 27400, daysFromDue: 55 },
        { num: "INV-1021", amount: 12300, daysFromDue: 48 },
        { num: "INV-1022", amount: 7600,  daysFromDue: 36 },
      ],
    },
    {
      name: "BluePeak Health",
      status: "On Hold", priority: "High", rep: "Dana Okafor",
      invoices: [
        { num: "INV-1030", amount: 41000, daysFromDue: 71 },
      ],
    },
    {
      name: "Vantage Robotics",
      status: "Promise to Pay", priority: "High", rep: "Avery Chen",
      invoices: [
        { num: "INV-1040", amount: 19250, daysFromDue: 41 },
        { num: "INV-1041", amount: 14800, daysFromDue: 33 },
      ],
    },
    {
      name: "Cascade Energy",
      status: "Current", priority: "Medium", rep: "Elliot Park",
      invoices: [
        { num: "INV-1050", amount: 22500, daysFromDue: 22 },
        { num: "INV-1051", amount: 8400,  daysFromDue: 12 },
      ],
    },
    {
      name: "Pinecrest Apparel",
      status: "Current", priority: "Medium", rep: "Brooke Patel",
      invoices: [
        { num: "INV-1060", amount: 15300, daysFromDue: 18 },
      ],
    },
    {
      name: "Quantum Optics",
      status: "In Dispute", priority: "Medium", rep: "Carlos Mendez",
      invoices: [
        { num: "INV-1070", amount: 9900, daysFromDue: 24 },
        { num: "INV-1071", amount: 6200, daysFromDue: 11 },
      ],
    },
    {
      name: "Riverstone Capital",
      status: "Current", priority: "Low", rep: "Dana Okafor",
      invoices: [
        { num: "INV-1080", amount: 18000, daysFromDue: -5  }, // not yet due
        { num: "INV-1081", amount: 11200, daysFromDue: -12 },
      ],
    },
    {
      name: "Sunset Media",
      status: "Current", priority: "Low", rep: "Elliot Park",
      invoices: [
        { num: "INV-1090", amount: 7500, daysFromDue: -3 },
      ],
    },
    {
      name: "GreenTree Builders",
      status: "Promise to Pay", priority: "Medium", rep: "Avery Chen",
      invoices: [
        { num: "INV-1100", amount: 13750, daysFromDue: 5 },
        { num: "INV-1101", amount: 8900,  daysFromDue: -8 },
      ],
    },
    {
      name: "Atlas Freight",
      status: "Legal", priority: "Critical", rep: "Carlos Mendez",
      invoices: [
        { num: "INV-1110", amount: 56000, daysFromDue: 187 },
        { num: "INV-1111", amount: 24000, daysFromDue: 152 },
      ],
    },
    {
      name: "Polaris Tech",
      status: "On Hold", priority: "High", rep: null,
      invoices: [
        { num: "INV-1120", amount: 17800, daysFromDue: 67 },
      ],
    },
    {
      name: "Bayside Brewing",
      status: "Current", priority: "Low", rep: "Brooke Patel",
      invoices: [
        { num: "INV-1130", amount: 4400, daysFromDue: 2 },
        { num: "INV-1131", amount: 3100, daysFromDue: -10 },
      ],
    },
    {
      name: "Crescent Pharma",
      status: "Current", priority: "Medium", rep: "Dana Okafor",
      invoices: [
        { num: "INV-1140", amount: 28200, daysFromDue: -2 },
      ],
    },
  ];

  for (const seed of accountSeeds) {
    const totalAr = round2(seed.invoices.reduce((s, i) => s + i.amount, 0));
    const overdueAr = round2(
      seed.invoices.filter((i) => i.daysFromDue > 0).reduce((s, i) => s + i.amount, 0),
    );
    await prisma.account.create({
      data: {
        name: seed.name,
        status: seed.status,
        priority: seed.priority,
        financeRep: seed.rep,
        csRep: seed.csRep ?? null,
        totalAr,
        overdueAr,
        invoices: {
          create: seed.invoices.map((inv) => ({
            invoiceNum: inv.num,
            amount: inv.amount,
            balance: inv.amount,
            dueDate: daysAgo(inv.daysFromDue),
            status: inv.status ?? "Open",
            agingDays: inv.daysFromDue > 0 ? inv.daysFromDue : 0,
          })),
        },
      },
    });
  }

  console.log("\u2192 Logging recent sync activity\u2026");
  const firstAccount = await prisma.account.findFirst();
  if (firstAccount) {
    await prisma.activity.create({
      data: {
        accountId: firstAccount.id,
        type: "sync",
        note: "Initial NetSuite + Salesforce sync (seed)",
        createdBy: "system",
      },
    });
  }

  const accountCount = await prisma.account.count();
  const invoiceCount = await prisma.invoice.count();
  const repCount = await prisma.user.count();
  console.log(`\u2713 Seeded ${repCount} reps, ${accountCount} accounts, ${invoiceCount} invoices.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
