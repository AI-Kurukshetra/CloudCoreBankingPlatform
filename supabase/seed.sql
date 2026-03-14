-- Seed data for CloudCore MVP

insert into customers (id, name, email, phone, kyc_status, created_at)
select
  gen_random_uuid(),
  'Customer ' || gs,
  'customer' || gs || '@cloudcore.demo',
  '+1 (555) 01' || lpad(gs::text, 2, '0'),
  case when gs % 5 = 0 then 'pending' when gs % 7 = 0 then 'rejected' else 'verified' end,
  now() - (gs || ' days')::interval
from generate_series(1,20) gs;

insert into accounts (id, customer_id, account_type, balance, status, created_at)
select
  gen_random_uuid(),
  (select id from customers order by created_at offset ((gs - 1) % 20) limit 1),
  case when gs % 2 = 0 then 'checking' else 'savings' end,
  round((random() * 200000 + 1500)::numeric, 2),
  'active',
  now() - (gs || ' hours')::interval
from generate_series(1,50) gs;

insert into transactions (id, account_id, amount, type, status, is_suspicious, suspicious_reason, created_at)
select
  gen_random_uuid(),
  (select id from accounts order by created_at offset ((gs - 1) % 50) limit 1),
  round((random() * 15000 + 50)::numeric, 2),
  case when gs % 3 = 0 then 'withdrawal' when gs % 5 = 0 then 'transfer' else 'deposit' end,
  'completed',
  case when gs % 33 = 0 then true else false end,
  case when gs % 33 = 0 then 'High-value transaction over $10,000' else null end,
  now() - (gs || ' minutes')::interval
from generate_series(1,200) gs;

insert into loans (id, customer_id, loan_amount, interest_rate, status, approved_at, created_at)
select
  gen_random_uuid(),
  (select id from customers order by created_at offset ((gs - 1) % 20) limit 1),
  round((random() * 200000 + 5000)::numeric, 2),
  round((random() * 4 + 4)::numeric, 2),
  case when gs % 2 = 0 then 'approved' else 'pending' end,
  case when gs % 2 = 0 then now() - (gs || ' days')::interval else null end,
  now() - (gs || ' days')::interval
from generate_series(1,5) gs;

insert into gl_accounts (id, code, name, type, balance)
values
  (gen_random_uuid(), '1000', 'Cash on Hand', 'asset', 500000),
  (gen_random_uuid(), '2000', 'Customer Deposits', 'liability', 350000),
  (gen_random_uuid(), '3000', 'Loan Portfolio', 'asset', 220000),
  (gen_random_uuid(), '4000', 'Interest Income', 'income', 45000);

insert into journal_entries (id, gl_account_id, amount, entry_type, description, created_at)
select
  gen_random_uuid(),
  (select id from gl_accounts order by code offset ((gs - 1) % 4) limit 1),
  round((random() * 5000 + 100)::numeric, 2),
  case when gs % 2 = 0 then 'debit' else 'credit' end,
  'Daily posting ' || gs,
  now() - (gs || ' hours')::interval
from generate_series(1,20) gs;

insert into roles (id, name, description)
values
  (gen_random_uuid(), 'admin', 'Full access to all modules'),
  (gen_random_uuid(), 'bank_operator', 'Customer and account operations'),
  (gen_random_uuid(), 'auditor', 'Read-only compliance access');

insert into permissions (id, name, description)
values
  (gen_random_uuid(), 'manage_customers', 'Create and update customers'),
  (gen_random_uuid(), 'manage_accounts', 'Create and update accounts'),
  (gen_random_uuid(), 'post_transactions', 'Post transactions'),
  (gen_random_uuid(), 'approve_loans', 'Approve loan applications'),
  (gen_random_uuid(), 'view_reports', 'View reporting dashboard');

insert into role_permissions (role_id, permission_id)
select
  (select id from roles where name = 'admin'),
  id
from permissions;

insert into fees (id, name, amount, created_at)
values
  (gen_random_uuid(), 'Monthly account fee', 12.00, now()),
  (gen_random_uuid(), 'Wire transfer fee', 18.00, now()),
  (gen_random_uuid(), 'Overdraft fee', 35.00, now());

insert into interest_rates (id, product, rate, effective_date)
values
  (gen_random_uuid(), 'Savings', 3.25, current_date),
  (gen_random_uuid(), 'Checking', 0.75, current_date),
  (gen_random_uuid(), 'Personal Loan', 6.10, current_date);

insert into branches (id, name, code, address)
values
  (gen_random_uuid(), 'Downtown HQ', 'HQ01', '100 Market Street, San Francisco, CA'),
  (gen_random_uuid(), 'East Side Branch', 'BR02', '2400 Eastside Ave, Austin, TX');

insert into audit_logs (id, action, actor, description, created_at)
values
  (gen_random_uuid(), 'SEED_DATA', 'system', 'Seed data loaded', now());

insert into notifications (id, title, message, severity, created_at)
values
  (gen_random_uuid(), 'Welcome', 'Core banking demo data is ready', 'info', now());
