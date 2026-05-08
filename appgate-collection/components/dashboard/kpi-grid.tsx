import { KpiCard } from "./kpi-card";
import { formatCurrency, formatPercent } from "@/lib/aging";
import type { KpiSummary } from "@/lib/types";
import { DollarSign, AlertTriangle, Percent, FileWarning, Wallet } from "lucide-react";

export function KpiGrid({ kpis }: { kpis: KpiSummary }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
      <KpiCard
        title="Total AR"
        value={formatCurrency(kpis.totalAr)}
        icon={DollarSign}
        href="/accounts"
      />
      <KpiCard
        title="Overdue AR"
        value={formatCurrency(kpis.overdueAr)}
        accent="danger"
        icon={AlertTriangle}
        href="/accounts?aging=overdue"
      />
      <KpiCard
        title="Overdue %"
        value={formatPercent(kpis.overduePercent)}
        accent={kpis.overduePercent > 25 ? "danger" : kpis.overduePercent > 10 ? "warning" : "success"}
        icon={Percent}
        href="/accounts?aging=overdue"
      />
      <KpiCard
        title="Invoices 31+ Days"
        value={kpis.invoices31Plus.toLocaleString()}
        accent="warning"
        icon={FileWarning}
        href="/accounts?aging=31plus"
      />
      <KpiCard
        title="Unapplied Payments"
        value={formatCurrency(kpis.unappliedPayments)}
        subValue="Pending Payment model"
        icon={Wallet}
      />
    </div>
  );
}
