import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { detectFraud } from "@/lib/fraud";
import { transactions } from "@/lib/data/mock";

export async function GET() {
  if (!isSupabaseConfigured) return NextResponse.json(transactions);

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured)
    return NextResponse.json({ ok: true, mode: "demo" });

  const payload = await request.json();
  const supabase = await createSupabaseServerClient();
  const { data: recent } = await supabase
    .from("transactions")
    .select("amount,type,created_at")
    .eq("account_id", payload.account_id)
    .order("created_at", { ascending: false })
    .limit(10);

  const fraudCheck = detectFraud(
    { amount: payload.amount, type: payload.type },
    recent ?? []
  );

  const { data, error } = await supabase
    .from("transactions")
    .insert({
      ...payload,
      status: payload.status ?? "completed",
      is_suspicious: fraudCheck.isSuspicious,
      suspicious_reason: fraudCheck.reason ?? null,
    })
    .select();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  if (fraudCheck.isSuspicious) {
    await supabase.from("notifications").insert({
      title: "Suspicious transaction flagged",
      message: fraudCheck.reason ?? "Rule-based fraud detection triggered",
      severity: "warning",
    });
  }

  return NextResponse.json(data, { status: 201 });
}
