import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  createSupabaseAdminClient,
  isAdminConfigured,
} from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  accounts,
  auditLogs,
  customers,
  loans,
  transactions,
} from "@/lib/data/mock";
import {
  Account,
  AuditLog,
  ChartDataPoint,
  Customer,
  DepositWithdrawalPoint,
  Loan,
  ReportSummary,
  Transaction,
} from "@/types";

async function getSupabaseClient() {
  if (isAdminConfigured) {
    return createSupabaseAdminClient();
  }
  return createSupabaseServerClient();
}

export async function getCustomers(): Promise<Customer[]> {
  if (!isSupabaseConfigured) return customers;
  const supabase = await getSupabaseClient();
  const { data } = await supabase.from("customers").select("*").limit(50);
  return (data ?? []) as Customer[];
}

export async function getAccounts(): Promise<Account[]> {
  if (!isSupabaseConfigured) return accounts;
  const supabase = await getSupabaseClient();
  const { data } = await supabase
    .from("accounts")
    .select(
      "id, account_number, customer_id, account_type, balance, status, created_at, customers(name)"
    )
    .limit(50);

  return (data ?? []).map((item) => ({
    id: item.id,
    account_number: item.account_number ?? null,
    customer_id: item.customer_id,
    customer_name: item.customers?.name ?? null,
    account_type: item.account_type,
    balance: item.balance,
    status: item.status,
    created_at: item.created_at,
  })) as Account[];
}

export async function getTransactions(): Promise<Transaction[]> {
  if (!isSupabaseConfigured) return transactions;
  const supabase = await getSupabaseClient();
  const { data } = await supabase
    .from("transactions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);
  return (data ?? []) as Transaction[];
}

export async function getLoans(): Promise<Loan[]> {
  if (!isSupabaseConfigured) return loans;
  const supabase = await getSupabaseClient();
  const { data } = await supabase
    .from("loans")
    .select("id, customer_id, application_number, loan_amount, interest_rate, status, approved_at, created_at, notes, customers(name, email, phone)")
    .limit(50);

  return (data ?? []).map((item) => ({
    id: item.id,
    customer_id: item.customer_id,
    customer_name: item.customers?.name ?? null,
    customer_email: item.customers?.email ?? null,
    customer_phone: item.customers?.phone ?? null,
    application_number: item.application_number ?? null,
    loan_amount: item.loan_amount,
    interest_rate: item.interest_rate,
    status: item.status,
    notes: item.notes ?? null,
    approved_at: item.approved_at,
    created_at: item.created_at,
  })) as Loan[];
}

export async function getFlaggedTransactions(): Promise<Transaction[]> {
  if (!isSupabaseConfigured) {
    return transactions.filter((txn) => txn.is_flagged || txn.is_suspicious);
  }

  const supabase = await getSupabaseClient();
  const { data } = await supabase
    .from("transactions")
    .select("*")
    .eq("is_flagged", true)
    .order("created_at", { ascending: false })
    .limit(50);

  return (data ?? []) as Transaction[];
}

export async function getAuditLogs(): Promise<AuditLog[]> {
  if (!isSupabaseConfigured) return auditLogs;
  const supabase = await getSupabaseClient();
  const { data } = await supabase
    .from("audit_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(15);
  return (data ?? []) as AuditLog[];
}

export async function getReportSummary(): Promise<ReportSummary> {
  if (!isSupabaseConfigured) {
    return {
      total_customers: customers.length,
      total_deposits: accounts.reduce((sum, item) => sum + item.balance, 0),
      transaction_volume: transactions.reduce(
        (sum, item) => sum + item.amount,
        0
      ),
      loans_issued: loans.filter((loan) => loan.status === "approved").length,
    };
  }

  const supabase = await getSupabaseClient();
  const { count: customerCount } = await supabase
    .from("customers")
    .select("id", { count: "exact", head: true });
  const { data: accountData } = await supabase
    .from("accounts")
    .select("balance");
  const { data: transactionData } = await supabase
    .from("transactions")
    .select("amount");
  const { count: loanCount } = await supabase
    .from("loans")
    .select("id", { count: "exact", head: true })
    .eq("status", "approved");

  const totalDeposits = (accountData ?? []).reduce(
    (sum, item) => sum + (item.balance ?? 0),
    0
  );
  const totalVolume = (transactionData ?? []).reduce(
    (sum, item) => sum + (item.amount ?? 0),
    0
  );

  return {
    total_customers: customerCount ?? 0,
    total_deposits: totalDeposits,
    transaction_volume: totalVolume,
    loans_issued: loanCount ?? 0,
  };
}

export async function getChartData() {
  const transactionVolume: ChartDataPoint[] = [
    { label: "Mon", value: 18 },
    { label: "Tue", value: 26 },
    { label: "Wed", value: 34 },
    { label: "Thu", value: 28 },
    { label: "Fri", value: 41 },
    { label: "Sat", value: 22 },
    { label: "Sun", value: 19 },
  ];

  const depositsWithdrawals: DepositWithdrawalPoint[] = [
    { label: "Mon", deposits: 120, withdrawals: 60 },
    { label: "Tue", deposits: 180, withdrawals: 95 },
    { label: "Wed", deposits: 210, withdrawals: 110 },
    { label: "Thu", deposits: 165, withdrawals: 85 },
    { label: "Fri", deposits: 240, withdrawals: 130 },
    { label: "Sat", deposits: 130, withdrawals: 75 },
    { label: "Sun", deposits: 100, withdrawals: 60 },
  ];

  const loanDistribution: ChartDataPoint[] = [
    { label: "SME", value: 45 },
    { label: "Mortgage", value: 30 },
    { label: "Auto", value: 15 },
    { label: "Personal", value: 10 },
  ];

  return { transactionVolume, depositsWithdrawals, loanDistribution };
}

export async function getComplianceFlags(): Promise<Transaction[]> {
  if (!isSupabaseConfigured) {
    return transactions.filter((txn) => txn.is_flagged || txn.is_suspicious);
  }

  const supabase = await getSupabaseClient();
  const { data } = await supabase
    .from("transactions")
    .select("*")
    .or("is_flagged.eq.true,is_suspicious.eq.true")
    .order("created_at", { ascending: false })
    .limit(25);

  return (data ?? []) as Transaction[];
}
