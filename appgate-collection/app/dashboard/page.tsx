import {
  getKpis,
  getAgingSummary,
  getTopOverdueAccounts,
} from "@/lib/queries/dashboard";
import { KpiGrid } from "@/components/dashboard/kpi-grid";
import { ForecastWidget } from "@/components/dashboard/forecast-widget";
import { getOpenInvoicesForForecast } from "@/lib/queries/forecast";
import { AgingSummary } from "@/components/dashboard/aging-summary";
import { AgingBarChart } from "@/components/dashboard/aging-bar-chart";
import { TopOverdueTable } from "@/components/dashboard/top-overdue-table";
import { PageHeader, todayLabel } from "@/components/shell/page-header";
import { SyncStatus } from "@/components/shell/sync-status";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [kpis, aging, top] = await Promise.all([
    getKpis(),
    getAgingSummary(),
    getTopOverdueAccounts(10),
  ]);
  const forecastInvoices = await getOpenInvoicesForForecast();

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 p-8">
      <PageHeader
        title="Dashboard"
        subtitle={todayLabel()}
        actions={<SyncStatus />}
      />

      <KpiGrid kpis={kpis} />

        <ForecastWidget invoices={forecastInvoices} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <AgingSummary rows={aging} />
        <AgingBarChart rows={aging} />
      </div>

      <TopOverdueTable rows={top} />
    </div>
  );
}
