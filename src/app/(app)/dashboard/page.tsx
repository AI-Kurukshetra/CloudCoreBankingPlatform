import { ArrowUpRight, ArrowDownLeft, Banknote } from "lucide-react";
import { MetricCard } from "@/components/dashboard/metric-card";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { PageHeader } from "@/components/layout/page-header";
import { TransactionVolumeChart } from "@/components/charts/transaction-volume-chart";
import { DepositsWithdrawalsChart } from "@/components/charts/deposits-withdrawals-chart";
import { LoanDistributionChart } from "@/components/charts/loan-distribution-chart";
import {
  getAuditLogs,
  getChartData,
  getReportSummary,
  getTransactions,
} from "@/lib/data/queries";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default async function DashboardPage() {
  const [summary, charts, logs, recentTransactions] = await Promise.all([
    getReportSummary(),
    getChartData(),
    getAuditLogs(),
    getTransactions(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Realtime view of customer growth, deposits, and compliance alerts."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total Customers"
          value={summary.total_customers.toLocaleString()}
          change="+8.2% in last 30 days"
          icon={<ArrowUpRight className="h-4 w-4 text-blue-600" />}
        />
        <MetricCard
          title="Total Deposits"
          value={`$${summary.total_deposits.toLocaleString()}`}
          change="+$1.2M month-to-date"
          icon={<Banknote className="h-4 w-4 text-blue-600" />}
        />
        <MetricCard
          title="Transaction Volume"
          value={`$${summary.transaction_volume.toLocaleString()}`}
          change="+12.4% this week"
          icon={<ArrowUpRight className="h-4 w-4 text-blue-600" />}
        />
        <MetricCard
          title="Loans Issued"
          value={summary.loans_issued.toLocaleString()}
          change="-2 pending approvals"
          icon={<ArrowDownLeft className="h-4 w-4 text-blue-600" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <TransactionVolumeChart data={charts.transactionVolume} />
        <DepositsWithdrawalsChart data={charts.depositsWithdrawals} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Transactions
            </h2>
            <p className="text-sm text-slate-500">
              Latest ledger activity across checking and savings accounts.
            </p>
            <div className="mt-4 overflow-hidden rounded-lg border border-slate-200">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction</TableHead>
                    <TableHead>Account</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentTransactions.slice(0, 5).map((txn) => (
                    <TableRow key={txn.id}>
                      <TableCell className="font-medium">
                        {txn.type.toUpperCase()}
                      </TableCell>
                      <TableCell className="text-slate-500">
                        {txn.account_id}
                      </TableCell>
                      <TableCell>${txn.amount.toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            txn.is_suspicious ? "destructive" : "secondary"
                          }
                        >
                          {txn.is_suspicious ? "Flagged" : txn.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
        <LoanDistributionChart data={charts.loanDistribution} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ActivityFeed logs={logs} />
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900">AI Fraud Demo</h3>
          <p className="mt-2 text-sm text-slate-500">
            Rule-based engine flags high-value transfers and rapid withdrawals.
            Configure thresholds in <span className="font-medium">Admin</span>.
          </p>
          <div className="mt-4 space-y-3 text-sm">
            <div className="rounded-lg border border-blue-100 bg-blue-50 p-3">
              <p className="font-medium text-blue-900">Active Rules</p>
              <ul className="mt-2 list-disc pl-4 text-blue-700">
                <li>Transactions over $10,000</li>
                <li>3+ withdrawals within 24 hours</li>
                <li>Transfers over $5,000</li>
              </ul>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-slate-500">Next review window</p>
              <p className="font-semibold text-slate-900">Every 15 minutes</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
