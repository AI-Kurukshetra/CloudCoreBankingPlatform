import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { loans } from "@/lib/data/mock";

export async function GET() {
  if (!isSupabaseConfigured) return NextResponse.json(loans);

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("loans").select("*");
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured)
    return NextResponse.json({ ok: true, mode: "demo" });

  const payload = await request.json();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("loans")
    .insert({ ...payload, status: payload.status ?? "pending" })
    .select();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}
