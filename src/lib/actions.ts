"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  createSupabaseAdminClient,
  isAdminConfigured,
} from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { detectFraud } from "@/lib/fraud";
import { Transaction } from "@/types";

function nextAccountNumber(latest?: string | null) {
  if (!latest) return "ACC-0001";
  const match = latest.match(/ACC-(\d+)/);
  if (!match) return "ACC-0001";
  const next = Number(match[1]) + 1;
  return `ACC-${String(next).padStart(4, "0")}`;
}

function nextApplicationNumber(latest?: string | null) {
  if (!latest) return "APP-0001";
  const match = latest.match(/APP-(\d+)/);
  if (!match) return "APP-0001";
  const next = Number(match[1]) + 1;
  return `APP-${String(next).padStart(4, "0")}`;
}

async function getSupabase() {
  return isAdminConfigured
    ? createSupabaseAdminClient()
    : await createSupabaseServerClient();
}

export async function createCustomer(formData: FormData) {
  if (!isSupabaseConfigured) return { ok: true };

  const supabase = await getSupabase();
  const payload = {
    name: String(formData.get("name")),
    email: String(formData.get("email")),
    phone: String(formData.get("phone")),
    kyc_status: String(formData.get("kyc_status") || "pending"),
  };

  const { data, error } = await supabase
    .from("customers")
    .insert(payload)
    .select()
    .single();

  if (error) return { ok: false, error: error.message };

  const documentFile = formData.get("document");
  if (
    documentFile instanceof File &&
    documentFile.size > 0 &&
    isAdminConfigured
  ) {
    const admin = createSupabaseAdminClient();
    const fileExt = documentFile.name.split(".").pop() ?? "pdf";
    const filePath = `${data.id}/${Date.now()}-${documentFile.name}`;

    const { error: uploadError } = await admin.storage
      .from("kyc-documents")
      .upload(filePath, documentFile, { contentType: documentFile.type });

    if (!uploadError) {
      const { data: publicUrl } = admin.storage
        .from("kyc-documents")
        .getPublicUrl(filePath);

      await admin.from("documents").insert({
        customer_id: data.id,
        file_url: publicUrl.publicUrl,
        document_type: fileExt,
      });
    }
  }

  await supabase.from("audit_logs").insert({
    action: "CREATE_CUSTOMER",
    actor: "system",
    description: `Created customer ${payload.name}`,
  });

  revalidatePath("/customers");
  return { ok: true, data };
}

export async function updateCustomer(id: string, formData: FormData) {
  if (!isSupabaseConfigured) return { ok: true };

  const supabase = await getSupabase();
  const payload = {
    name: String(formData.get("name")),
    email: String(formData.get("email")),
    phone: String(formData.get("phone")),
    kyc_status: String(formData.get("kyc_status") || "pending"),
  };

  const { data, error } = await supabase
    .from("customers")
    .update(payload)
    .eq("id", id)
    .select()
    .single();

  if (error) return { ok: false, error: error.message };

  await supabase.from("audit_logs").insert({
    action: "UPDATE_CUSTOMER",
    actor: "system",
    description: `Updated customer ${id}`,
  });

  revalidatePath("/customers");
  return { ok: true, data };
}

export async function deleteCustomer(id: string) {
  if (!isSupabaseConfigured) return { ok: true };

  const supabase = await getSupabase();

  const { error } = await supabase.from("customers").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  await supabase.from("audit_logs").insert({
    action: "DELETE_CUSTOMER",
    actor: "system",
    description: `Deleted customer ${id}`,
  });

  revalidatePath("/customers");
  return { ok: true };
}

export async function createAccount(formData: FormData) {
  if (!isSupabaseConfigured) return { ok: true };

  const supabase = await getSupabase();

  const { data: latestAccount } = await supabase
    .from("accounts")
    .select("account_number")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const accountNumber = nextAccountNumber(latestAccount?.account_number ?? null);

  const payload = {
    customer_id: String(formData.get("customer_id")),
    account_number: accountNumber,
    account_type: String(formData.get("account_type")),
    balance: Number(formData.get("balance") ?? 0),
    status: "active",
  };

  const { data, error } = await supabase.from("accounts").insert(payload).select();
  if (error) return { ok: false, error: error.message };

  await supabase.from("audit_logs").insert({
    action: "CREATE_ACCOUNT",
    actor: "system",
    description: `Created ${payload.account_type} account ${accountNumber}`,
  });

  revalidatePath("/accounts");
  return { ok: true, data };
}

export async function updateAccount(id: string, formData: FormData) {
  if (!isSupabaseConfigured) return { ok: true };

  const supabase = await getSupabase();

  const payload = {
    account_type: String(formData.get("account_type")),
    balance: Number(formData.get("balance") ?? 0),
    status: String(formData.get("status") ?? "active"),
  };

  const { data, error } = await supabase
    .from("accounts")
    .update(payload)
    .eq("id", id)
    .select()
    .single();

  if (error) return { ok: false, error: error.message };

  await supabase.from("audit_logs").insert({
    action: "UPDATE_ACCOUNT",
    actor: "system",
    description: `Updated account ${id}`,
  });

  revalidatePath("/accounts");
  return { ok: true, data };
}

export async function deleteAccount(id: string) {
  if (!isSupabaseConfigured) return { ok: true };

  const supabase = await getSupabase();

  const { error } = await supabase.from("accounts").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  await supabase.from("audit_logs").insert({
    action: "DELETE_ACCOUNT",
    actor: "system",
    description: `Deleted account ${id}`,
  });

  revalidatePath("/accounts");
  return { ok: true };
}

export async function depositToAccount(id: string, amount: number) {
  if (!isSupabaseConfigured) return { ok: true };
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, error: "Deposit amount must be greater than zero." };
  }

  const supabase = await getSupabase();
  const { data: account, error } = await supabase
    .from("accounts")
    .select("balance, account_number")
    .eq("id", id)
    .single();

  if (error) return { ok: false, error: error.message };

  const newBalance = Number(account.balance ?? 0) + amount;

  const { error: updateError } = await supabase
    .from("accounts")
    .update({ balance: newBalance })
    .eq("id", id);

  if (updateError) return { ok: false, error: updateError.message };

  await supabase.from("audit_logs").insert({
    action: "DEPOSIT_ACCOUNT",
    actor: "system",
    description: `Deposited ${amount} to ${account.account_number ?? id}`,
  });

  revalidatePath("/accounts");
  return { ok: true, data: { balance: newBalance } };
}

export async function withdrawFromAccount(id: string, amount: number) {
  if (!isSupabaseConfigured) return { ok: true };
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, error: "Withdrawal amount must be greater than zero." };
  }

  const supabase = await getSupabase();
  const { data: account, error } = await supabase
    .from("accounts")
    .select("balance, account_number")
    .eq("id", id)
    .single();

  if (error) return { ok: false, error: error.message };

  const currentBalance = Number(account.balance ?? 0);
  if (amount > currentBalance) {
    return { ok: false, error: "Withdrawal exceeds available balance." };
  }

  const newBalance = currentBalance - amount;

  const { error: updateError } = await supabase
    .from("accounts")
    .update({ balance: newBalance })
    .eq("id", id);

  if (updateError) return { ok: false, error: updateError.message };

  await supabase.from("audit_logs").insert({
    action: "WITHDRAW_ACCOUNT",
    actor: "system",
    description: `Withdrew ${amount} from ${account.account_number ?? id}`,
  });

  revalidatePath("/accounts");
  return { ok: true, data: { balance: newBalance } };
}

export async function createTransaction(formData: FormData) {
  if (!isSupabaseConfigured) return { ok: true };

  const supabase = await getSupabase();
  const accountId = String(formData.get("account_id") ?? "").trim();
  const amount = Number(formData.get("amount"));
  const type = String(formData.get("type")) as Transaction["type"];

  if (!accountId) {
    return { ok: false, error: "Please select an account." };
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, error: "Amount must be greater than zero." };
  }

  if (type !== "deposit" && type !== "withdrawal") {
    return { ok: false, error: "Only deposit and withdrawal are supported." };
  }

  const { data: account, error: accountError } = await supabase
    .from("accounts")
    .select("balance, account_number")
    .eq("id", accountId)
    .single();

  if (accountError || !account) {
    return { ok: false, error: accountError?.message ?? "Account not found." };
  }

  const currentBalance = Number(account.balance ?? 0);
  if (type === "withdrawal" && amount > currentBalance) {
    return { ok: false, error: "Withdrawal exceeds available balance." };
  }

  const { data: recent } = await supabase
    .from("transactions")
    .select("amount,type,created_at")
    .eq("account_id", accountId)
    .order("created_at", { ascending: false })
    .limit(10);

  const fraudCheck = detectFraud({ amount, type }, recent ?? []);

  const payload = {
    account_id: accountId,
    amount,
    type,
    status: "completed",
    is_suspicious: fraudCheck.isSuspicious,
    suspicious_reason: fraudCheck.reason ?? null,
    is_flagged: fraudCheck.isSuspicious,
    flag_reason: fraudCheck.reason ?? null,
  };

  const { data, error } = await supabase
    .from("transactions")
    .insert(payload)
    .select();

  if (error) return { ok: false, error: error.message };

  const newBalance =
    type === "deposit" ? currentBalance + amount : currentBalance - amount;

  const { error: updateError } = await supabase
    .from("accounts")
    .update({ balance: newBalance })
    .eq("id", accountId);

  if (updateError) {
    return { ok: false, error: updateError.message };
  }

  await supabase.from("audit_logs").insert({
    action: "CREATE_TRANSACTION",
    actor: "system",
    description: `Posted ${type} for ${account.account_number ?? accountId}`,
  });

  if (fraudCheck.isSuspicious) {
    await supabase.from("notifications").insert({
      title: "Suspicious transaction flagged",
      message: fraudCheck.reason ?? "Rule-based fraud detection triggered",
      severity: "warning",
    });
  }

  revalidatePath("/transactions");
  revalidatePath("/compliance");
  revalidatePath("/accounts");
  return { ok: true, data };
}

export async function updateLoan(id: string, formData: FormData) {
  if (!isSupabaseConfigured) return { ok: true };

  const supabase = await getSupabase();
  const payload = {
    loan_amount: Number(formData.get("loan_amount")),
    status: String(formData.get("status") ?? "pending"),
    notes: String(formData.get("notes") ?? "").trim() || null,
  };

  const { data, error } = await supabase
    .from("loans")
    .update(payload)
    .eq("id", id)
    .select()
    .single();

  if (error) return { ok: false, error: error.message };

  await supabase.from("audit_logs").insert({
    action: "UPDATE_LOAN",
    actor: "system",
    description: `Updated loan ${id}`,
  });

  revalidatePath("/loans");
  return { ok: true, data };
}

export async function updateLoanStatus(id: string, status: string) {
  if (!isSupabaseConfigured) return { ok: true };

  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("loans")
    .update({ status })
    .eq("id", id)
    .select()
    .single();

  if (error) return { ok: false, error: error.message };

  await supabase.from("audit_logs").insert({
    action: status === "approved" ? "APPROVE_LOAN" : "REJECT_LOAN",
    actor: "system",
    description: `Set loan ${id} to ${status}`,
  });

  revalidatePath("/loans");
  return { ok: true, data };
}

export async function deleteLoan(id: string) {
  if (!isSupabaseConfigured) return { ok: true };

  const supabase = await getSupabase();
  const { error } = await supabase.from("loans").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  await supabase.from("audit_logs").insert({
    action: "DELETE_LOAN",
    actor: "system",
    description: `Deleted loan ${id}`,
  });

  revalidatePath("/loans");
  return { ok: true };
}

export async function markTransactionReviewed(id: string) {
  if (!isSupabaseConfigured) return { ok: true };

  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("transactions")
    .update({ status: "reviewed" })
    .eq("id", id)
    .select()
    .single();

  if (error) return { ok: false, error: error.message };

  await supabase.from("audit_logs").insert({
    action: "REVIEW_TRANSACTION",
    actor: "system",
    description: `Reviewed flagged transaction ${id}`,
  });

  revalidatePath("/flagged-transactions");
  revalidatePath("/compliance");
  return { ok: true, data };
}

export async function removeTransactionFlag(id: string) {
  if (!isSupabaseConfigured) return { ok: true };

  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("transactions")
    .update({ is_flagged: false, flag_reason: null })
    .eq("id", id)
    .select()
    .single();

  if (error) return { ok: false, error: error.message };

  await supabase.from("audit_logs").insert({
    action: "REMOVE_FLAG",
    actor: "system",
    description: `Removed flag from transaction ${id}`,
  });

  revalidatePath("/flagged-transactions");
  revalidatePath("/compliance");
  return { ok: true, data };
}

export async function createLoanApplication(formData: FormData) {
  if (!isSupabaseConfigured) return { ok: true };

  const supabase = await getSupabase();

  const { data: latestLoan } = await supabase
    .from("loans")
    .select("application_number")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const applicationNumber = nextApplicationNumber(
    latestLoan?.application_number ?? null
  );

  const payload = {
    customer_id: String(formData.get("customer_id")),
    application_number: applicationNumber,
    loan_amount: Number(formData.get("loan_amount")),
    interest_rate: Number(formData.get("interest_rate")),
    status: "pending",
  };

  const { data, error } = await supabase.from("loans").insert(payload).select();

  if (error) return { ok: false, error: error.message };

  await supabase.from("audit_logs").insert({
    action: "CREATE_LOAN",
    actor: "system",
    description: `Loan application ${applicationNumber} submitted for ${payload.customer_id}`,
  });

  revalidatePath("/loans");
  return { ok: true, data };
}
