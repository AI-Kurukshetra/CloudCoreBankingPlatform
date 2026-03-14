"use client";

import { FormEvent, useState, useTransition } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { Customer } from "@/types";
import { updateCustomer, deleteCustomer } from "@/lib/actions";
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

export function CustomerRowActions({ customer }: { customer: Customer }) {
  const router = useRouter();
  const [kycStatus, setKycStatus] = useState(customer.kyc_status);
  const [isUpdating, startUpdate] = useTransition();
  const [isDeleting, startDelete] = useTransition();

  const handleUpdate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    startUpdate(async () => {
      const result = await updateCustomer(customer.id, formData);
      if (!result?.ok) {
        toast.error(result?.error ?? "Failed to update customer");
        return;
      }
      toast.success("Customer updated successfully");
      router.refresh();
    });
  };

  const handleDelete = () => {
    startDelete(async () => {
      const result = await deleteCustomer(customer.id);
      if (!result?.ok) {
        toast.error(result?.error ?? "Failed to delete customer");
        return;
      }
      toast.success("Customer deleted successfully");
      router.refresh();
    });
  };

  return (
    <div className="flex items-center justify-end gap-2">
      <Dialog>
        <DialogTrigger render={<Button variant="ghost" size="icon" />}>
          <Pencil className="h-4 w-4" />
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit customer</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor={`name-${customer.id}`}>Full name</Label>
              <Input
                id={`name-${customer.id}`}
                name="name"
                defaultValue={customer.name}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor={`email-${customer.id}`}>Email</Label>
              <Input
                id={`email-${customer.id}`}
                name="email"
                type="email"
                defaultValue={customer.email}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor={`phone-${customer.id}`}>Phone</Label>
              <Input
                id={`phone-${customer.id}`}
                name="phone"
                defaultValue={customer.phone}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor={`kyc-${customer.id}`}>KYC status</Label>
              <Select value={kycStatus} onValueChange={setKycStatus}>
                <SelectTrigger id={`kyc-${customer.id}`}>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
              <input type="hidden" name="kyc_status" value={kycStatus} />
            </div>
            <Button type="submit" className="w-full" disabled={isUpdating}>
              {isUpdating ? "Updating..." : "Update customer"}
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
            <AlertDialogTitle>Delete customer?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this customer? This action cannot be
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
