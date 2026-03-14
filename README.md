# CloudCore Banking Platform MVP

CloudCore is a cloud-native core banking MVP inspired by Nymbus and modern fintech dashboards. It ships with a clean admin UI, Supabase-backed data model, rule-based AI fraud demo, and modular Next.js architecture ready for Vercel.

## Stack

- Next.js (App Router, TypeScript)
- Supabase (Postgres, Auth, Realtime, Storage)
- shadcn/ui + Tailwind
- Recharts

## Features

- Customer onboarding with KYC status + document upload
- Accounts (checking/savings), balances, status
- Transactions (deposits, withdrawals, transfers)
- Loan applications + approvals workflow
- General ledger + journal entries
- Compliance monitoring (KYC, AML flags, suspicious activity)
- Role-based access control (admin, operator, auditor)
- Audit logging for critical actions
- Notifications system
- Reporting dashboard + charts
- AI fraud detection demo (rule-based)

## Getting Started

```bash
npm install
npm run dev
```

Visit http://localhost:3000

## Environment Variables

Create `.env.local` using `.env.example`.

```bash
cp .env.example .env.local
```

## Supabase Setup

1. Create a Supabase project.
2. In Supabase SQL Editor, run the schema:

```
./supabase/schema.sql
```

3. Then run the seed script:

```
./supabase/seed.sql
```

4. Enable storage bucket named `kyc-documents`.
5. Add environment variables from Supabase to `.env.local`.

## Scripts

- `npm run dev` - start dev server
- `npm run build` - production build
- `npm run seed` - optional JS-based seed script (uses Supabase credentials)

## Project Structure

```
src/
  app/
    (app)/
      dashboard/
      customers/
      accounts/
      transactions/
      loans/
      compliance/
      reports/
      admin/
    (auth)/login/
    api/
  components/
    charts/
    dashboard/
    layout/
    ui/
  lib/
    data/
    supabase/
  types/
```

## Fraud Detection Demo

Rule-based checks live in `src/lib/fraud.ts` and flag:
- Transactions over $10,000
- 3+ withdrawals in 24 hours
- Transfers over $5,000

Flagged transactions appear in the Compliance module and audit log.

## Deployment (Vercel)

- Push to GitHub
- Import into Vercel
- Set environment variables
- Deploy
