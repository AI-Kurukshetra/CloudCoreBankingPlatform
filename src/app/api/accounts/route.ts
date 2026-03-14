import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { accounts } from "@/lib/data/mock";

export async function GET() {
  if (!isSupabaseConfigured) return NextResponse.json(accounts);

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("accounts").select("*");
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured)
    return NextResponse.json({ ok: true, mode: "demo" });

  const payload = await request.json();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("accounts").insert(payload).select();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}
