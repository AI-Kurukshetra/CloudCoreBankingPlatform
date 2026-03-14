import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { getCustomers } from "@/lib/data/queries";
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
import { CustomerForm } from "@/components/forms/customer-form";
import { CustomerRowActions } from "@/components/customers/customer-row-actions";

export default async function CustomersPage() {
  const customers = await getCustomers();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="Onboard, verify, and manage customer profiles."
        actions={
          <Dialog>
            <DialogTrigger render={<Button className="gap-2" />}>
              <Plus className="h-4 w-4" />
              New Customer
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Create customer</DialogTitle>
              </DialogHeader>
              <CustomerForm />
            </DialogContent>
          </Dialog>
        }
      />

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>KYC</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map((customer) => (
              <TableRow key={customer.id}>
                <TableCell className="font-medium">
                  {customer.name}
                </TableCell>
                <TableCell className="text-slate-500">
                  {customer.email}
                </TableCell>
                <TableCell>{customer.phone}</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      customer.kyc_status === "verified"
                        ? "secondary"
                        : customer.kyc_status === "rejected"
                        ? "destructive"
                        : "outline"
                    }
                  >
                    {customer.kyc_status}
                  </Badge>
                </TableCell>
                <TableCell className="text-slate-500">
                  {customer.created_at}
                </TableCell>
                <TableCell>
                  <CustomerRowActions customer={customer} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
