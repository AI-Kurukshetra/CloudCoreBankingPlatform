"use client";

import { FormEvent, useState, useTransition } from "react";
import { toast } from "sonner";
import { createLoanApplication } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Customer } from "@/types";

export function LoanForm({ customers }: { customers: Customer[] }) {
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
  const [isPending, startTransition] = useTransition();

  const selectedCustomer = customers.find((customer) => customer.id === customerId);
  const selectedLabel = selectedCustomer?.name ?? "Select customer";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const result = await createLoanApplication(formData);
      if (!result?.ok) {
        toast.error(result?.error ?? "Failed to submit loan application");
        return;
      }
      toast.success("Loan application submitted");
      form.reset();
      setCustomerId(customers[0]?.id ?? "");
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-2">
        <Label htmlFor="customer_id">Customer</Label>
        <Select value={customerId} onValueChange={setCustomerId}>
          <SelectTrigger id="customer_id">
            <SelectValue>{selectedLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {customers.map((customer) => (
              <SelectItem key={customer.id} value={customer.id}>
                {customer.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <input type="hidden" name="customer_id" value={customerId} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="loan_amount">Loan amount</Label>
        <Input id="loan_amount" name="loan_amount" type="number" step="0.01" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="interest_rate">Interest rate (%)</Label>
        <Input id="interest_rate" name="interest_rate" type="number" step="0.01" />
      </div>
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Submitting..." : "Submit application"}
      </Button>
    </form>
  );
}
