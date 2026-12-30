import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { isDodoConfigured } from "@/lib/dodo";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "stamply",
    database: isSupabaseConfigured() ? "supabase" : "demo",
    payments: isDodoConfigured()
      ? `dodo_${process.env.DODO_PAYMENTS_ENVIRONMENT || "test_mode"}`
      : "dodo_pending_keys",
    region: process.env.VERCEL_REGION || "local",
  });
}
