"use client";

import { FormEvent, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { createAccount } from "@/lib/actions";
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

export function AccountForm({ customers }: { customers: Customer[] }) {
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
  const [accountType, setAccountType] = useState("checking");
  const [isPending, startTransition] = useTransition();

  const selectedCustomerName = useMemo(() => {
    return customers.find((customer) => customer.id === customerId)?.name ?? "";
  }, [customers, customerId]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const result = await createAccount(formData);
      if (!result?.ok) {
        toast.error(result?.error ?? "Failed to create account");
        return;
      }
      toast.success("Account created successfully");
      form.reset();
      setCustomerId(customers[0]?.id ?? "");
      setAccountType("checking");
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-2">
        <Label htmlFor="customer_id">Customer</Label>
        <Select value={customerId} onValueChange={setCustomerId}>
          <SelectTrigger id="customer_id" className="w-full">
            <SelectValue placeholder="Select customer">
              {selectedCustomerName || "Select customer"}
            </SelectValue>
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
        <Label htmlFor="account_type">Account type</Label>
        <Select value={accountType} onValueChange={setAccountType}>
          <SelectTrigger id="account_type" className="w-full">
            <SelectValue placeholder="Select type">
              {accountType === "checking" ? "Checking" : "Savings"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="checking">Checking</SelectItem>
            <SelectItem value="savings">Savings</SelectItem>
          </SelectContent>
        </Select>
        <input type="hidden" name="account_type" value={accountType} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="balance">Opening balance</Label>
        <Input id="balance" name="balance" type="number" step="0.01" />
      </div>
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Creating..." : "Create account"}
      </Button>
    </form>
  );
}
