import { PageHeader } from "@/components/layout/page-header";
import { getReportSummary, getChartData } from "@/lib/data/queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TransactionVolumeChart } from "@/components/charts/transaction-volume-chart";
import { DepositsWithdrawalsChart } from "@/components/charts/deposits-withdrawals-chart";
import { LoanDistributionChart } from "@/components/charts/loan-distribution-chart";

export default async function ReportsPage() {
  const [summary, charts] = await Promise.all([
    getReportSummary(),
    getChartData(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Executive reporting across deposits, loans, and transaction flow."
      />

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>Total Customers</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              {summary.total_customers.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Deposits</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              ${summary.total_deposits.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Transaction Volume</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              ${summary.transaction_volume.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Loans Issued</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              {summary.loans_issued.toLocaleString()}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <TransactionVolumeChart data={charts.transactionVolume} />
        <DepositsWithdrawalsChart data={charts.depositsWithdrawals} />
      </div>

      <LoanDistributionChart data={charts.loanDistribution} />
    </div>
  );
}
