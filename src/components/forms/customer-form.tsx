"use client";

import { FormEvent, useState, useTransition } from "react";
import { toast } from "sonner";
import { createCustomer } from "@/lib/actions";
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

export function CustomerForm() {
  const [kycStatus, setKycStatus] = useState("pending");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const result = await createCustomer(formData);
      if (!result?.ok) {
        toast.error(result?.error ?? "Failed to create customer");
        return;
      }
      toast.success("Customer created successfully");
      form.reset();
      setKycStatus("pending");
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-2">
        <Label htmlFor="name">Full name</Label>
        <Input id="name" name="name" placeholder="Jordan Lee" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="phone">Phone</Label>
        <Input id="phone" name="phone" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="kyc_status">KYC status</Label>
        <Select value={kycStatus} onValueChange={setKycStatus}>
          <SelectTrigger id="kyc_status">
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
      <div className="grid gap-2">
        <Label htmlFor="document">KYC document</Label>
        <Input id="document" name="document" type="file" />
      </div>
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Creating..." : "Create customer"}
      </Button>
    </form>
  );
}
