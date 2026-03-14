-- CloudCore Banking Platform MVP schema

create extension if not exists "pgcrypto";

create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null,
  phone text,
  kyc_status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete cascade,
  file_url text not null,
  document_type text,
  created_at timestamptz not null default now()
);

create table if not exists accounts (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete cascade,
  account_type text not null,
  balance numeric(14,2) not null default 0,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  account_id uuid references accounts(id) on delete cascade,
  amount numeric(14,2) not null,
  type text not null,
  status text not null default 'pending',
  is_suspicious boolean not null default false,
  suspicious_reason text,
  created_at timestamptz not null default now()
);

create table if not exists loan_applications (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete cascade,
  loan_amount numeric(14,2) not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists loans (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete cascade,
  loan_amount numeric(14,2) not null,
  interest_rate numeric(5,2) not null,
  status text not null default 'pending',
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists gl_accounts (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  type text not null,
  balance numeric(14,2) not null default 0
);

create table if not exists journal_entries (
  id uuid primary key default gen_random_uuid(),
  gl_account_id uuid references gl_accounts(id) on delete cascade,
  amount numeric(14,2) not null,
  entry_type text not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  actor text not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  message text not null,
  severity text not null default 'info',
  created_at timestamptz not null default now()
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists fees (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  amount numeric(12,2) not null,
  created_at timestamptz not null default now()
);

create table if not exists interest_rates (
  id uuid primary key default gen_random_uuid(),
  product text not null,
  rate numeric(5,2) not null,
  effective_date date not null
);

create table if not exists branches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text unique not null,
  address text
);

create table if not exists roles (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  description text
);

create table if not exists permissions (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  description text
);

create table if not exists role_permissions (
  role_id uuid references roles(id) on delete cascade,
  permission_id uuid references permissions(id) on delete cascade,
  primary key (role_id, permission_id)
);

create table if not exists users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text,
  created_at timestamptz not null default now()
);

create table if not exists user_roles (
  user_id uuid references users(id) on delete cascade,
  role_id uuid references roles(id) on delete cascade,
  primary key (user_id, role_id)
);

create index if not exists idx_accounts_customer_id on accounts(customer_id);
create index if not exists idx_transactions_account_id on transactions(account_id);
create index if not exists idx_loans_customer_id on loans(customer_id);
create index if not exists idx_documents_customer_id on documents(customer_id);
create index if not exists idx_audit_logs_action on audit_logs(action);
create index if not exists idx_notifications_severity on notifications(severity);

alter table customers enable row level security;
alter table accounts enable row level security;
alter table transactions enable row level security;
alter table loans enable row level security;
alter table audit_logs enable row level security;
alter table notifications enable row level security;

create policy "read_customers" on customers for select to authenticated using (true);
create policy "write_customers" on customers for insert to authenticated with check (true);

create policy "read_accounts" on accounts for select to authenticated using (true);
create policy "write_accounts" on accounts for insert to authenticated with check (true);

create policy "read_transactions" on transactions for select to authenticated using (true);
create policy "write_transactions" on transactions for insert to authenticated with check (true);

create policy "read_loans" on loans for select to authenticated using (true);
create policy "write_loans" on loans for insert to authenticated with check (true);

create policy "read_audit" on audit_logs for select to authenticated using (true);
create policy "write_audit" on audit_logs for insert to authenticated with check (true);

create policy "read_notifications" on notifications for select to authenticated using (true);
create policy "write_notifications" on notifications for insert to authenticated with check (true);
