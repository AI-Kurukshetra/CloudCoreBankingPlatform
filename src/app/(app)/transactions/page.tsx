import { PageHeader } from "@/components/layout/page-header";
import { getAccounts, getTransactions } from "@/lib/data/queries";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { NewTransactionDialog } from "@/components/transactions/new-transaction-dialog";

export default async function TransactionsPage() {
  const [transactions, accounts] = await Promise.all([
    getTransactions(),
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
        title="Transactions"
        description="Process deposits and withdrawals across accounts."
        actions={<NewTransactionDialog accounts={accounts} />}
      />

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Account</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((txn) => (
              <TableRow key={txn.id}>
                <TableCell className="font-medium">
                  {accountLookup.get(txn.account_id)?.number ?? txn.account_id}
                </TableCell>
                <TableCell className="text-slate-500">
                  {accountLookup.get(txn.account_id)?.customer ?? "Customer"}
                </TableCell>
                <TableCell className="capitalize">{txn.type}</TableCell>
                <TableCell>${txn.amount.toLocaleString()}</TableCell>
                <TableCell>
                  <Badge
                    variant={txn.is_suspicious ? "destructive" : "secondary"}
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
  );
}
