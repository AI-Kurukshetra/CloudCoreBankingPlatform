import { PageHeader } from "@/components/layout/page-header";
import { getAccounts, getFlaggedTransactions } from "@/lib/data/queries";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { FlaggedTransactionActions } from "@/components/transactions/flagged-transaction-actions";

export default async function FlaggedTransactionsPage() {
  const [transactions, accounts] = await Promise.all([
    getFlaggedTransactions(),
    getAccounts(),
  ]);

  const accountLookup = new Map(
    accounts.map((account) => [
      account.id,
      `${account.account_number ?? account.id} - ${account.customer_name ?? "Customer"}`,
    ])
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Flagged Transactions"
        description="Review transactions flagged by automated rules."
      />

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Transaction</TableHead>
              <TableHead>Account</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-6 text-center text-sm text-slate-500">
                  No flagged transactions found.
                </TableCell>
              </TableRow>
            ) : (
              transactions.map((txn) => {
                const accountLabel =
                  accountLookup.get(txn.account_id) ?? txn.account_id;

                return (
                  <TableRow key={txn.id}>
                    <TableCell className="font-medium" title={txn.id}>
                      {txn.id.slice(0, 8)}
                    </TableCell>
                    <TableCell className="text-slate-600">
                      {accountLabel}
                    </TableCell>
                    <TableCell>${txn.amount.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant="destructive">
                        {txn.flag_reason ??
                          txn.suspicious_reason ??
                          "Rule-based flag"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(txn.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <FlaggedTransactionActions
                        transaction={txn}
                        accountLabel={accountLabel}
                      />
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
