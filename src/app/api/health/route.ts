import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { isDodoConfigured } from "@/lib/dodo";

export async function GET() {
  const appleReady = Boolean(
    process.env.APPLE_TEAM_ID &&
      process.env.APPLE_PASS_TYPE_ID &&
      process.env.APPLE_SIGNER_CERT_BASE64 &&
      process.env.APPLE_SIGNER_KEY_BASE64 &&
      process.env.APPLE_WWDR_CERT_BASE64
  );

  return NextResponse.json({
    ok: true,
    service: "stamply",
    database: isSupabaseConfigured() ? "supabase" : "demo",
    payments: isDodoConfigured()
      ? `dodo_${process.env.DODO_PAYMENTS_ENVIRONMENT || "test_mode"}`
      : "dodo_pending_keys",
    appleWallet: appleReady ? "signed_ready" : "pending_certs",
    region: process.env.VERCEL_REGION || "local",
  });
}
