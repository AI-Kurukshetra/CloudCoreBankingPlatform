"use client";

import { FormEvent, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Eye, Pencil, PiggyBank, Trash2, Wallet } from "lucide-react";
import { Account, Customer } from "@/types";
import {
  deleteAccount,
  depositToAccount,
  updateAccount,
  withdrawFromAccount,
} from "@/lib/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function AccountRowActions({
  account,
  customers,
}: {
  account: Account;
  customers: Customer[];
}) {
  const router = useRouter();
  const [accountType, setAccountType] = useState(account.account_type);
  const [status, setStatus] = useState(account.status);
  const [depositAmount, setDepositAmount] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [isUpdating, startUpdate] = useTransition();
  const [isDeleting, startDelete] = useTransition();
  const [isDepositing, startDeposit] = useTransition();
  const [isWithdrawing, startWithdraw] = useTransition();

  const customerName = useMemo(() => {
    return (
      account.customer_name ||
      customers.find((customer) => customer.id === account.customer_id)?.name ||
      account.customer_id
    );
  }, [account.customer_id, account.customer_name, customers]);

  const handleUpdate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    startUpdate(async () => {
      const result = await updateAccount(account.id, formData);
      if (!result?.ok) {
        toast.error(result?.error ?? "Failed to update account");
        return;
      }
      toast.success("Account updated successfully");
      router.refresh();
    });
  };

  const handleDelete = () => {
    startDelete(async () => {
      const result = await deleteAccount(account.id);
      if (!result?.ok) {
        toast.error(result?.error ?? "Failed to delete account");
        return;
      }
      toast.success("Account deleted successfully");
      router.refresh();
    });
  };

  const handleDeposit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = Number(depositAmount);

    startDeposit(async () => {
      const result = await depositToAccount(account.id, amount);
      if (!result?.ok) {
        toast.error(result?.error ?? "Failed to deposit");
        return;
      }
      toast.success("Deposit completed");
      setDepositAmount("");
      router.refresh();
    });
  };

  const handleWithdraw = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = Number(withdrawAmount);

    startWithdraw(async () => {
      const result = await withdrawFromAccount(account.id, amount);
      if (!result?.ok) {
        toast.error(result?.error ?? "Failed to withdraw");
        return;
      }
      toast.success("Withdrawal completed");
      setWithdrawAmount("");
      router.refresh();
    });
  };

  return (
    <div className="flex items-center justify-end gap-2">
      <Dialog>
        <DialogTrigger render={<Button variant="ghost" size="icon" />}>
          <Eye className="h-4 w-4" />
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Account details</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Account number</span>
              <span className="font-medium">
                {account.account_number ?? account.id}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Customer</span>
              <span className="font-medium">{customerName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Account type</span>
              <span className="font-medium capitalize">{account.account_type}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Balance</span>
              <span className="font-medium">${account.balance.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Status</span>
              <span className="font-medium capitalize">{account.status}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Created</span>
              <span className="font-medium">{account.created_at}</span>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog>
        <DialogTrigger render={<Button variant="ghost" size="icon" />}>
          <Pencil className="h-4 w-4" />
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit account</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor={`type-${account.id}`}>Account type</Label>
              <Select value={accountType} onValueChange={setAccountType}>
                <SelectTrigger id={`type-${account.id}`}>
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
              <Label htmlFor={`balance-${account.id}`}>Balance</Label>
              <Input
                id={`balance-${account.id}`}
                name="balance"
                type="number"
                step="0.01"
                defaultValue={account.balance}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor={`status-${account.id}`}>Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger id={`status-${account.id}`}>
                  <SelectValue placeholder="Select status">
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="frozen">Frozen</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
              <input type="hidden" name="status" value={status} />
            </div>
            <Button type="submit" className="w-full" disabled={isUpdating}>
              {isUpdating ? "Updating..." : "Update account"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog>
        <DialogTrigger render={<Button variant="ghost" size="icon" />}>
          <PiggyBank className="h-4 w-4" />
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Deposit funds</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleDeposit} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor={`deposit-${account.id}`}>Amount</Label>
              <Input
                id={`deposit-${account.id}`}
                type="number"
                step="0.01"
                value={depositAmount}
                onChange={(event) => setDepositAmount(event.target.value)}
              />
            </div>
            <Button type="submit" className="w-full" disabled={isDepositing}>
              {isDepositing ? "Depositing..." : "Deposit"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog>
        <DialogTrigger render={<Button variant="ghost" size="icon" />}>
          <Wallet className="h-4 w-4" />
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Withdraw funds</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleWithdraw} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor={`withdraw-${account.id}`}>Amount</Label>
              <Input
                id={`withdraw-${account.id}`}
                type="number"
                step="0.01"
                value={withdrawAmount}
                onChange={(event) => setWithdrawAmount(event.target.value)}
              />
            </div>
            <Button type="submit" className="w-full" disabled={isWithdrawing}>
              {isWithdrawing ? "Withdrawing..." : "Withdraw"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="ghost" size="icon" />}>
          <Trash2 className="h-4 w-4 text-red-500" />
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete account?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this account? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
