import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { isDodoConfigured } from "@/lib/dodo";
import { isAppleWalletConfigured } from "@/lib/wallet/apple-pass";
import { isEmailConfigured } from "@/lib/email";

export async function GET(request: NextRequest) {
  // Reading searchParams keeps health checks fresh on every request
  void request.nextUrl.searchParams;

  return NextResponse.json({
    ok: true,
    service: "stamply",
    database: isSupabaseConfigured() ? "supabase" : "demo",
    payments: isDodoConfigured()
      ? `dodo_${process.env.DODO_PAYMENTS_ENVIRONMENT || "test_mode"}`
      : "dodo_pending_keys",
    appleWallet: isAppleWalletConfigured() ? "signed_ready" : "pending_certs",
    email: isEmailConfigured() ? "resend_ready" : "pending_key",
    adminSecurity: "locked",
    region: process.env.VERCEL_REGION || "local",
  });
}
