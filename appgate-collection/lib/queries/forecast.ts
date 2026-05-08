import { prisma } from '@/lib/db';
import type { ForecastInvoice } from '@/lib/forecast';

export async function getOpenInvoicesForForecast(): Promise<ForecastInvoice[]> {
  const invoices = await prisma.invoice.findMany({
    where: { balance: { gt: 0 } },
    include: { account: { include: { billingEntity: true } } },
  });
  return invoices.map((inv) => ({
    id: inv.id,
    accountId: inv.accountId,
    accountName: inv.account?.name ?? 'Unknown',
    amount: inv.balance,
    amountLocal: inv.amountLocal ?? null,
    fxRateToUsd: inv.fxRateToUsd ?? null,
    currency: inv.currency ?? 'USD',
    dueDate: inv.dueDate,
    entityName: inv.account?.billingEntity?.name ?? null,
    status: inv.account?.status ?? (inv.agingDays > 0 ? 'Overdue' : 'Current'),
    csRep: inv.account?.csRep ?? null,
    financeRep: inv.account?.financeRep ?? null,
  }));
}
