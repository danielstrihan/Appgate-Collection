import Link from "next/link";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/shell/page-header";
import { AllAccountsTable, type AccountRow } from "@/components/accounts/all-accounts-table";
function daysSince(d){const dt=typeof d==="string"?new Date(d):d;return Math.floor((Date.now()-dt.getTime())/86400000);}

type Search = {
  aging?: string;
  status?: string;
  priority?: string;
  rep?: string;
};

const AGING_LABELS: Record<string, string> = {
  current: "Current (not yet due)",
  "1-30": "1\u201330 days overdue",
  "31-60": "31\u201360 days overdue",
  "61-90": "61\u201390 days overdue",
  "90plus": "90+ days overdue",
  "overdue": "All overdue",
  "31plus": "31+ days overdue",
};

function matchesAging(bucket: string, oldestDays: number, hasOpen: boolean): boolean {
  if (!hasOpen) return bucket === "current";
  if (bucket === "current") return oldestDays <= 0;
  if (bucket === "1-30") return oldestDays >= 1 && oldestDays <= 30;
  if (bucket === "31-60") return oldestDays >= 31 && oldestDays <= 60;
  if (bucket === "61-90") return oldestDays >= 61 && oldestDays <= 90;
  if (bucket === "90plus") return oldestDays > 90;
  if (bucket === "overdue") return oldestDays >= 1;
  if (bucket === "31plus") return oldestDays >= 31;
  return true;
}

export default async function AccountsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = (await searchParams) ?? {};
  const accounts = await prisma.account.findMany({
    include: {
      invoices: {
        where: { status: { not: "Paid" } },
        orderBy: { dueDate: "asc" },
      },
      contacts: { orderBy: [{ isPrimary: 'desc' }, { name: 'asc' }] },
      billingEntity: true,
    },
    orderBy: { name: "asc" },
  });

  let rows: AccountRow[] = accounts.map((a) => {
    const oldest = a.invoices[0];
    const oldestDays = oldest ? daysSince(oldest.dueDate) : 0;
    return {
      id: a.id,
      name: a.name,
      status: a.status,
      priority: a.priority,
      totalAr: a.totalAr,
      overdueAr: a.overdueAr,
      oldestDays,
      openInvoices: a.invoices.length,
      financeRep: a.financeRep ?? null,
      csRep: a.csRep ?? null,
      salesRep: a.salesRep ?? null,
      einvoicePlatform: a.einvoicePlatform ?? null,
      contacts: a.contacts.map((c: any) => ({ id: c.id, name: c.name, role: c.role, email: c.email ?? null, phone: c.phone ?? null, isPrimary: c.isPrimary })),
      entityName: a.billingEntity?.name ?? null,
      currency: a.billingEntity?.baseCurrency ?? "USD",
      totalArLocal: (() => {
        const cur = a.billingEntity?.baseCurrency;
        if (!cur || cur === "USD") return null;
        const sum = a.invoices.reduce((s, inv: any) => s + (inv.amountLocal ?? 0), 0);
        return sum > 0 ? sum : null;
      })(),
      overdueArLocal: (() => {
        const cur = a.billingEntity?.baseCurrency;
        if (!cur || cur === "USD") return null;
        // overdueAr is USD; approximate local via avg fx of overdue invoices
        const overdueInvs = a.invoices.filter((inv: any) => inv.balance > 0 && new Date(inv.dueDate) < new Date());
        if (overdueInvs.length === 0) return null;
        const sumLocal = overdueInvs.reduce((s, inv: any) => s + ((inv.amountLocal ?? 0) * (inv.balance / (inv.amount || 1))), 0);
        return sumLocal > 0 ? sumLocal : null;
      })(),
    };
  });

  const activeFilters: { label: string; clearHref: string }[] = [];

  if (params.aging && AGING_LABELS[params.aging]) {
    rows = rows.filter((r) => matchesAging(params.aging!, r.oldestDays, r.openInvoices > 0));
    activeFilters.push({ label: `Aging: ${AGING_LABELS[params.aging]}`, clearHref: clearParam(params, "aging") });
  }
  if (params.status) {
    rows = rows.filter((r) => r.status.toLowerCase() === params.status!.toLowerCase());
    activeFilters.push({ label: `Status: ${params.status}`, clearHref: clearParam(params, "status") });
  }
  if (params.priority) {
    rows = rows.filter((r) => r.priority.toLowerCase() === params.priority!.toLowerCase());
    activeFilters.push({ label: `Priority: ${params.priority}`, clearHref: clearParam(params, "priority") });
  }
  if (params.rep) {
    rows = rows.filter((r) => r.financeRep === params.rep || r.csRep === params.rep);
    activeFilters.push({ label: `Rep: ${params.rep}`, clearHref: clearParam(params, "rep") });
  }

  const totalOverdue = rows.reduce((s, r) => s + r.overdueAr, 0);
  const overdueCount = rows.filter((r) => r.overdueAr > 0).length;

  return (
    <div>
      <PageHeader
        title="All Accounts"
        subtitle={`${rows.length} customers \u2022 ${overdueCount} with open balances \u2022 $${totalOverdue.toLocaleString()} total overdue`}
      />
      <div className="p-8 space-y-4">
        {activeFilters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-wide text-slate-500">Filtered by</span>
            {activeFilters.map((f) => (
              <Link
                key={f.label}
                href={f.clearHref}
                className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700 ring-1 ring-sky-200 hover:bg-sky-100"
                title="Clear this filter"
              >
                {f.label}
                <span aria-hidden>{"\u00d7"}</span>
              </Link>
            ))}
            <Link href="/accounts" className="text-xs text-slate-500 hover:text-slate-900 underline">
              Clear all
            </Link>
          </div>
        )}
        <AllAccountsTable rows={rows} summary={{ totalCustomers: rows.length, openBalances: overdueCount, totalOverdue }} />
      </div>
    </div>
  );
}

function clearParam(params: Search, key: keyof Search): string {
  const next = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (k !== key && v) next.set(k, String(v));
  }
  const qs = next.toString();
  return qs ? `/accounts?${qs}` : "/accounts";
}
