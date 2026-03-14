import { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="grid min-h-screen lg:grid-cols-2">
        <div className="relative flex min-h-[40vh] items-center justify-center overflow-hidden bg-slate-900 p-10 text-white lg:min-h-screen">
          <div className="absolute inset-0 bg-[url('/auth-bg.jpg')] bg-cover bg-center" />
          <div className="absolute inset-0 bg-[linear-gradient(135deg,_rgba(15,23,42,0.92),_rgba(15,23,42,0.55))]" />
          <div className="relative z-10 max-w-md space-y-4">
            <p className="text-xs uppercase tracking-[0.3em] text-blue-200">
              CloudCore Banking
            </p>
            <h1 className="text-3xl font-semibold">Welcome to CloudCore</h1>
            <p className="text-sm text-blue-100">
              Manage customers, accounts, and compliance workflows in a single
              cloud-native core banking dashboard.
            </p>
          </div>
        </div>
        <div className="relative flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-50" />
          <div className="absolute inset-0 bg-white/85" />
          <div className="relative z-10 w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
