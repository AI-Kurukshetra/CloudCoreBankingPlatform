export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  kyc_status: "pending" | "verified" | "rejected";
  created_at: string;
};

export type Account = {
  id: string;
  customer_id: string;
  customer_name?: string | null;
  account_number?: string | null;
  account_type: "checking" | "savings";
  balance: number;
  status: "active" | "frozen" | "closed";
  created_at: string;
};

export type Transaction = {
  id: string;
  account_id: string;
  amount: number;
  type: "deposit" | "withdrawal" | "transfer";
  status: "pending" | "completed" | "failed" | "reviewed";
  created_at: string;
  is_suspicious?: boolean;
  suspicious_reason?: string | null;
  is_flagged?: boolean;
  flag_reason?: string | null;
};

export type Loan = {
  id: string;
  customer_id: string;
  customer_name?: string | null;
  customer_email?: string | null;
  customer_phone?: string | null;
  application_number?: string | null;
  loan_amount: number;
  interest_rate: number;
  status: "pending" | "approved" | "rejected" | "declined" | "disbursed";
  notes?: string | null;
  approved_at?: string | null;
  created_at: string;
};

export type AuditLog = {
  id: string;
  action: string;
  actor: string;
  description: string;
  created_at: string;
};

export type Notification = {
  id: string;
  title: string;
  message: string;
  severity: "info" | "warning" | "critical";
  created_at: string;
};

export type ChartDataPoint = {
  label: string;
  value: number;
};

export type DepositWithdrawalPoint = {
  label: string;
  deposits: number;
  withdrawals: number;
};

export type ReportSummary = {
  total_customers: number;
  total_deposits: number;
  transaction_volume: number;
  loans_issued: number;
};
