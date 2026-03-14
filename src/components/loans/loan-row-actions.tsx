"use client";

import { useState, useTransition } from "react";
import { Eye, Pencil, Check, X, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Loan } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { updateLoan, updateLoanStatus, deleteLoan } from "@/lib/actions";

export function LoanRowActions({ loan }: { loan: Loan }) {
  const [viewOpen, setViewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleStatus = (status: "approved" | "rejected") => {
    startTransition(async () => {
      const result = await updateLoanStatus(loan.id, status);
      if (!result?.ok) {
        toast.error(result?.error ?? "Failed to update status");
        return;
      }
      toast.success(`Loan ${status}`);
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteLoan(loan.id);
      if (!result?.ok) {
        toast.error(result?.error ?? "Failed to delete loan");
        return;
      }
      toast.success("Loan deleted");
      setDeleteOpen(false);
    });
  };

  const handleEditSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await updateLoan(loan.id, formData);
      if (!result?.ok) {
        toast.error(result?.error ?? "Failed to update loan");
        return;
      }
      toast.success("Loan updated");
      setEditOpen(false);
    });
  };

  return (
    <div className="flex items-center gap-1">
      <Button variant="ghost" size="icon" onClick={() => setViewOpen(true)}>
        <Eye className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={() => setEditOpen(true)}>
        <Pencil className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => handleStatus("approved")}
        disabled={isPending}
      >
        <Check className="h-4 w-4 text-green-600" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => handleStatus("rejected")}
        disabled={isPending}
      >
        <X className="h-4 w-4 text-rose-600" />
      </Button>
      <Button variant="ghost" size="icon" onClick={() => setDeleteOpen(true)}>
        <Trash2 className="h-4 w-4" />
      </Button>

      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Loan Details</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-slate-500">Application:</span>{" "}
              {loan.application_number ?? loan.id}
            </div>
            <div>
              <span className="text-slate-500">Customer:</span>{" "}
              {loan.customer_name ?? loan.customer_id}
            </div>
            <div>
              <span className="text-slate-500">Phone:</span>{" "}
              {loan.customer_phone ?? "-"}
            </div>
            <div>
              <span className="text-slate-500">Email:</span>{" "}
              {loan.customer_email ?? "-"}
            </div>
            <div>
              <span className="text-slate-500">Amount:</span>{" "}
              ${loan.loan_amount.toLocaleString()}
            </div>
            <div>
              <span className="text-slate-500">Status:</span>{" "}
              {loan.status}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Loan</DialogTitle>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleEditSubmit}>
            <div className="grid gap-2">
              <Label htmlFor={`loan_amount_${loan.id}`}>Loan amount</Label>
              <Input
                id={`loan_amount_${loan.id}`}
                name="loan_amount"
                type="number"
                step="0.01"
                min="0"
                defaultValue={loan.loan_amount}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor={`status_${loan.id}`}>Status</Label>
              <select
                id={`status_${loan.id}`}
                name="status"
                defaultValue={loan.status}
                className="h-10 rounded-md border border-input bg-white px-3 text-sm"
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="declined">Declined</option>
                <option value="disbursed">Disbursed</option>
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor={`notes_${loan.id}`}>Notes</Label>
              <Input id={`notes_${loan.id}`} name="notes" defaultValue={loan.notes ?? ""} />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Loan</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            Are you sure you want to delete this loan application?
          </p>
          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isPending}>
              {isPending ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
