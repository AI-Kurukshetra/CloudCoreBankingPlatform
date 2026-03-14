import { ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { getAccounts, getComplianceFlags } from "@/lib/data/queries";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function CompliancePage() {
  const [flags, accounts] = await Promise.all([
    getComplianceFlags(),
    getAccounts(),
  ]);

  const accountLookup = new Map(
    accounts.map((account) => [
      account.id,
      {
        number: account.account_number ?? account.id,
        customer: account.customer_name ?? "Customer",
      },
    ])
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Compliance"
        description="Monitor KYC status, AML flags, and suspicious transactions."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>KYC Review Queue</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">12</p>
            <p className="text-sm text-slate-500">Pending verification</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>AML Flags</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">4</p>
            <p className="text-sm text-slate-500">Requires analyst review</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Suspicious Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{flags.length}</p>
            <p className="text-sm text-slate-500">AI fraud demo engine</p>
          </CardContent>
        </Card>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-blue-600" />
          <h2 className="text-base font-semibold text-slate-900">
            Flagged Transactions
          </h2>
        </div>
        <div className="mt-4 overflow-hidden rounded-lg border border-slate-200">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Account</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Reason</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {flags.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-6 text-center text-sm text-slate-500">
                    No flagged transactions found.
                  </TableCell>
                </TableRow>
              ) : (
                flags.map((txn) => (
                  <TableRow key={txn.id}>
                    <TableCell className="font-medium">{txn.id.slice(0, 8)}</TableCell>
                    <TableCell className="text-slate-500">
                      {accountLookup.get(txn.account_id)?.number ?? txn.account_id} - {accountLookup.get(txn.account_id)?.customer ?? "Customer"}
                    </TableCell>
                    <TableCell className="capitalize">{txn.type}</TableCell>
                    <TableCell>${txn.amount.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant="destructive">
                        {txn.suspicious_reason ?? "Rule-based flag"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
