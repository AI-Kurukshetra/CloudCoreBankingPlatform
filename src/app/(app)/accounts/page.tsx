import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { getAccounts, getCustomers } from "@/lib/data/queries";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AccountForm } from "@/components/forms/account-form";
import { AccountRowActions } from "@/components/accounts/account-row-actions";

export default async function AccountsPage() {
  const [accounts, customers] = await Promise.all([
    getAccounts(),
    getCustomers(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Accounts"
        description="Manage checking and savings accounts across branches."
        actions={
          <Dialog>
            <DialogTrigger render={<Button className="gap-2" />}>
              <Plus className="h-4 w-4" />
              New Account
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Create account</DialogTitle>
              </DialogHeader>
              <AccountForm customers={customers} />
            </DialogContent>
          </Dialog>
        }
      />

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Account</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Balance</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {accounts.map((account) => (
              <TableRow key={account.id}>
                <TableCell className="font-medium">
                  {account.account_number ?? account.id}
                </TableCell>
                <TableCell className="text-slate-700">
                  {account.customer_name ?? account.customer_id}
                </TableCell>
                <TableCell className="capitalize">{account.account_type}</TableCell>
                <TableCell>${account.balance.toLocaleString()}</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      account.status === "active" ? "secondary" : "outline"
                    }
                  >
                    {account.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <AccountRowActions account={account} customers={customers} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
