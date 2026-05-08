import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

// Frozen FX rates per 1 USD ("how many local units = 1 USD")
const FX: Record<string, number> = { USD: 1, GBP: 0.79, JPY: 156, BRL: 5.05, COP: 4100, SEK: 10.6 };

const ENTITIES = [
  { code: 'AP-US', name: 'Appgate US Inc.',         country: 'US', baseCurrency: 'USD' as const },
  { code: 'AP-UK', name: 'Appgate UK Ltd.',         country: 'GB', baseCurrency: 'GBP' as const },
  { code: 'AP-JP', name: 'Appgate Japan K.K.',      country: 'JP', baseCurrency: 'JPY' as const },
  { code: 'AP-BR', name: 'Appgate Brasil Ltda.',    country: 'BR', baseCurrency: 'BRL' as const },
  { code: 'AP-CO', name: 'Appgate Colombia S.A.S.', country: 'CO', baseCurrency: 'COP' as const },
  { code: 'AP-SE', name: 'Appgate Sverige AB',      country: 'SE', baseCurrency: 'SEK' as const },
];

// Each customer name → entity code (one entity per customer)
const CUSTOMER_TO_ENTITY: Record<string, string> = {
  'Northwind Logistics':  'AP-US',
  'Helios Manufacturing': 'AP-US',
  'Stellar Foods Co':     'AP-UK',
  'BluePeak Health':      'AP-US',
  'Vantage Robotics':     'AP-JP',
  'Cascade Energy':       'AP-BR',
  'Pinecrest Apparel':    'AP-CO',
  'Riverstone Capital':   'AP-UK',
  'Quantum Optics':       'AP-SE',
  'Sunset Media':         'AP-US',
  'GreenTree Builders':   'AP-BR',
  'Polaris Tech':         'AP-US',
  'Bayside Brewing':      'AP-CO',
  'Crescent Pharma':      'AP-UK',
  'Apex Logistics':       'AP-JP',
};

async function main() {
  // 1) Upsert entities
  for (const e of ENTITIES) {
    await prisma.billingEntity.upsert({
      where: { code: e.code },
      create: e,
      update: { name: e.name, country: e.country, baseCurrency: e.baseCurrency },
    });
  }
  console.log('✓ Upserted', ENTITIES.length, 'billing entities');

  // 2) Assign each customer to its entity
  const entities = await prisma.billingEntity.findMany();
  const byCode = new Map(entities.map(e => [e.code, e]));
  let assigned = 0;
  for (const [name, code] of Object.entries(CUSTOMER_TO_ENTITY)) {
    const ent = byCode.get(code);
    if (!ent) continue;
    const r = await prisma.account.updateMany({
      where: { name },
      data: { billingEntityId: ent.id },
    });
    assigned += r.count;
  }
  console.log('✓ Assigned', assigned, 'customers to entities');

  // 3) For each invoice, set currency/amountLocal/fxRateToUsd/amountUsd
  const invoices = await prisma.invoice.findMany({ include: { account: { include: { billingEntity: true } } } });
  let updated = 0;
  for (const inv of invoices) {
    const cur = inv.account?.billingEntity?.baseCurrency ?? 'USD';
    const rate = FX[cur] ?? 1;
    const amountUsd = inv.amount; // existing amount is treated as USD value
    const amountLocal = +(amountUsd * rate).toFixed(cur === 'JPY' || cur === 'COP' ? 0 : 2);
    await prisma.invoice.update({
      where: { id: inv.id },
      data: {
        currency: cur as any,
        amountLocal,
        fxRateToUsd: 1 / rate,
        amountUsd,
      },
    });
    updated++;
  }
  console.log('✓ Updated', updated, 'invoices with currency + USD amounts');
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
