import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "stamply",
    mode: isSupabaseConfigured() ? "supabase" : "demo",
    region: process.env.VERCEL_REGION || "local",
  });
}
