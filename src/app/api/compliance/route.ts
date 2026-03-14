import { NextResponse } from "next/server";
import { getComplianceFlags } from "@/lib/data/queries";

export async function GET() {
  const flags = await getComplianceFlags();
  return NextResponse.json(flags);
}
