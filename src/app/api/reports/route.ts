import { NextResponse } from "next/server";
import { getReportSummary } from "@/lib/data/queries";

export async function GET() {
  const summary = await getReportSummary();
  return NextResponse.json(summary);
}
