import {
  Account,
  AuditLog,
  Customer,
  Loan,
  Notification,
  Transaction,
} from "@/types";

export const customers: Customer[] = [
  {
    id: "cust_001",
    name: "Ava Nguyen",
    email: "ava.nguyen@cloudcore.demo",
    phone: "+1 (415) 555-1030",
    kyc_status: "verified",
    created_at: "2026-03-12 10:14 AM",
  },
  {
    id: "cust_002",
    name: "Malik Johnson",
    email: "malik.johnson@cloudcore.demo",
    phone: "+1 (312) 555-0788",
    kyc_status: "pending",
    created_at: "2026-03-11 04:42 PM",
  },
  {
    id: "cust_003",
    name: "Sofia Alvarez",
    email: "sofia.alvarez@cloudcore.demo",
    phone: "+1 (646) 555-2201",
    kyc_status: "verified",
    created_at: "2026-03-10 09:05 AM",
  },
  {
    id: "cust_004",
    name: "Ethan Patel",
    email: "ethan.patel@cloudcore.demo",
    phone: "+1 (213) 555-4480",
    kyc_status: "rejected",
    created_at: "2026-03-09 01:30 PM",
  },
];

export const accounts: Account[] = [
  {
    id: "acct_1001",
    customer_id: "cust_001",
    account_type: "checking",
    balance: 182450.35,
    status: "active",
    created_at: "2026-03-12 10:15 AM",
  },
  {
    id: "acct_1002",
    customer_id: "cust_001",
    account_type: "savings",
    balance: 74022.1,
    status: "active",
    created_at: "2026-03-12 10:16 AM",
  },
  {
    id: "acct_1003",
    customer_id: "cust_002",
    account_type: "checking",
    balance: 9250.0,
    status: "active",
    created_at: "2026-03-11 04:45 PM",
  },
];

export const transactions: Transaction[] = [
  {
    id: "txn_2001",
    account_id: "acct_1001",
    amount: 12500,
    type: "deposit",
    status: "completed",
    created_at: "2026-03-13 09:12 AM",
  },
  {
    id: "txn_2002",
    account_id: "acct_1001",
    amount: 4500,
    type: "withdrawal",
    status: "completed",
    created_at: "2026-03-13 11:30 AM",
    is_suspicious: true,
    suspicious_reason: "Rapid withdrawals detected in a 24 hour window",
  },
  {
    id: "txn_2003",
    account_id: "acct_1002",
    amount: 9800,
    type: "transfer",
    status: "pending",
    created_at: "2026-03-13 02:45 PM",
  },
];

export const loans: Loan[] = [
  {
    id: "loan_3001",
    customer_id: "cust_001",
    loan_amount: 50000,
    interest_rate: 6.2,
    status: "approved",
    approved_at: "2026-03-12 02:20 PM",
    created_at: "2026-03-11 10:00 AM",
  },
  {
    id: "loan_3002",
    customer_id: "cust_003",
    loan_amount: 125000,
    interest_rate: 5.5,
    status: "pending",
    approved_at: null,
    created_at: "2026-03-12 03:15 PM",
  },
];

export const auditLogs: AuditLog[] = [
  {
    id: "log_01",
    action: "CREATE_ACCOUNT",
    actor: "admin@cloudcore.demo",
    description: "Created checking account acct_1001",
    created_at: "2026-03-13 09:10 AM",
  },
  {
    id: "log_02",
    action: "CREATE_TRANSACTION",
    actor: "ops@cloudcore.demo",
    description: "Posted $12,500 deposit for acct_1001",
    created_at: "2026-03-13 09:12 AM",
  },
  {
    id: "log_03",
    action: "FLAG_COMPLIANCE",
    actor: "ai-fraud@cloudcore.demo",
    description: "Flagged txn_2002 for rapid withdrawals",
    created_at: "2026-03-13 11:31 AM",
  },
];

export const notifications: Notification[] = [
  {
    id: "notif_01",
    title: "New transaction alert",
    message: "Deposit of $12,500 posted to acct_1001",
    severity: "info",
    created_at: "2026-03-13 09:12 AM",
  },
  {
    id: "notif_02",
    title: "Compliance review",
    message: "Transaction txn_2002 flagged for rapid withdrawals",
    severity: "warning",
    created_at: "2026-03-13 11:31 AM",
  },
];
