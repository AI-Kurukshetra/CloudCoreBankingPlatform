import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { getCustomers, getLoans } from "@/lib/data/queries";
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
import { LoanForm } from "@/components/forms/loan-form";
import { LoanRowActions } from "@/components/loans/loan-row-actions";

export default async function LoansPage() {
  const [loans, customers] = await Promise.all([getLoans(), getCustomers()]);

  const customerLookup = new Map(
    customers.map((customer) => [customer.id, customer.name])
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Loans"
        description="Track loan applications, approvals, and disbursements."
        actions={
          <Dialog>
            <DialogTrigger render={<Button className="gap-2" />}>
              <Plus className="h-4 w-4" />
              New Loan
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Loan application</DialogTitle>
              </DialogHeader>
              <LoanForm customers={customers} />
            </DialogContent>
          </Dialog>
        }
      />

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Application</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Loan Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loans.map((loan) => {
              const name =
                loan.customer_name ??
                customerLookup.get(loan.customer_id) ??
                "Customer";
              return (
                <TableRow key={loan.id}>
                  <TableCell className="font-medium" title={loan.id}>
                    {(loan.application_number ?? loan.id.slice(0, 8))} - {name}
                  </TableCell>
                  <TableCell className="text-slate-600">{loan.customer_phone ?? "-"}</TableCell>
                  <TableCell className="text-slate-600">
                    {loan.customer_email ? (
                      <a className="text-blue-600 hover:underline" href={`mailto:${loan.customer_email}`}>
                        {loan.customer_email}
                      </a>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell>${loan.loan_amount.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        loan.status === "approved"
                          ? "secondary"
                          : loan.status === "declined" || loan.status === "rejected"
                          ? "destructive"
                          : "outline"
                      }
                    >
                      {loan.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <LoanRowActions loan={loan} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
