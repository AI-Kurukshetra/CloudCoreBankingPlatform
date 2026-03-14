"use client";

import { FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createTransaction } from "@/lib/actions";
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
import { Account } from "@/types";

export function TransactionForm({
  accounts,
  onSuccess,
}: {
  accounts: Account[];
  onSuccess?: () => void;
}) {
  const router = useRouter();
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? "");
  const [type, setType] = useState("deposit");
  const [isPending, startTransition] = useTransition();

  const selectedAccount = accounts.find((account) => account.id === accountId);
  const selectedLabel = selectedAccount
    ? selectedAccount.account_number
      ? `${selectedAccount.account_number} - ${selectedAccount.customer_name ?? "Customer"}`
      : selectedAccount.customer_name ?? "Customer"
    : "Select account";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const result = await createTransaction(formData);
      if (!result?.ok) {
        toast.error(result?.error ?? "Failed to post transaction");
        return;
      }
      toast.success("Transaction posted successfully");
      form.reset();
      setAccountId(accounts[0]?.id ?? "");
      setType("deposit");
      router.refresh();
      onSuccess?.();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-2">
        <Label htmlFor="account_id">Account</Label>
        <Select value={accountId} onValueChange={setAccountId}>
          <SelectTrigger id="account_id">
            <SelectValue>{selectedLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {accounts.map((account) => (
              <SelectItem key={account.id} value={account.id}>
                {account.account_number ? `${account.account_number} - ${account.customer_name ?? "Customer"}` : account.customer_name ?? "Customer"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <input type="hidden" name="account_id" value={accountId} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="type">Type</Label>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger id="type">
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="deposit">Deposit</SelectItem>
            <SelectItem value="withdrawal">Withdrawal</SelectItem>
          </SelectContent>
        </Select>
        <input type="hidden" name="type" value={type} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="amount">Amount</Label>
        <Input id="amount" name="amount" type="number" step="0.01" min="0.01" />
      </div>
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Posting..." : "Post transaction"}
      </Button>
    </form>
  );
}
