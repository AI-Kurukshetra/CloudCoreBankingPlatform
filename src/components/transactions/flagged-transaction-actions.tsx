"use client";

import { useState, useTransition } from "react";
import { Eye, CheckCircle, FlagOff } from "lucide-react";
import { toast } from "sonner";
import { Transaction } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { markTransactionReviewed, removeTransactionFlag } from "@/lib/actions";

export function FlaggedTransactionActions({
  transaction,
  accountLabel,
}: {
  transaction: Transaction;
  accountLabel: string;
}) {
  const [viewOpen, setViewOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleReviewed = () => {
    startTransition(async () => {
      const result = await markTransactionReviewed(transaction.id);
      if (!result?.ok) {
        toast.error(result?.error ?? "Failed to mark reviewed");
        return;
      }
      toast.success("Transaction marked as reviewed");
    });
  };

  const handleRemoveFlag = () => {
    startTransition(async () => {
      const result = await removeTransactionFlag(transaction.id);
      if (!result?.ok) {
        toast.error(result?.error ?? "Failed to remove flag");
        return;
      }
      toast.success("Flag removed");
    });
  };

  return (
    <div className="flex items-center gap-1">
      <Button variant="ghost" size="icon" onClick={() => setViewOpen(true)}>
        <Eye className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={handleReviewed}
        disabled={isPending}
      >
        <CheckCircle className="h-4 w-4 text-green-600" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={handleRemoveFlag}
        disabled={isPending}
      >
        <FlagOff className="h-4 w-4 text-rose-600" />
      </Button>

      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Transaction Details</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-slate-500">Transaction:</span>{" "}
              {transaction.id}
            </div>
            <div>
              <span className="text-slate-500">Account:</span>{" "}
              {accountLabel}
            </div>
            <div>
              <span className="text-slate-500">Type:</span>{" "}
              {transaction.type}
            </div>
            <div>
              <span className="text-slate-500">Amount:</span>{" "}
              ${transaction.amount.toLocaleString()}
            </div>
            <div>
              <span className="text-slate-500">Reason:</span>{" "}
              {transaction.flag_reason ?? transaction.suspicious_reason ?? "Rule-based flag"}
            </div>
            <div>
              <span className="text-slate-500">Date:</span>{" "}
              {new Date(transaction.created_at).toLocaleString()}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
