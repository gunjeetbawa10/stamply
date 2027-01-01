import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server-rpc";
import {
  buildSignedApplePassBuffer,
  isAppleWalletConfigured,
} from "@/lib/wallet/apple-pass";

export async function GET(request: NextRequest) {
  if (!isAppleWalletConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Apple Wallet signing certificates are not configured in environment variables yet.",
      },
      { status: 503 }
    );
  }

  try {
    const sp = request.nextUrl.searchParams;
    const memberCode = (sp.get("member") || "PR1-4092").trim().toUpperCase().slice(0, 24);
    let shopName = sp.get("shop") || "Amber Roast Coffee";
    let rewardTitle = sp.get("reward") || "One free coffee on the house";
    let stamps = Number(sp.get("stamps") || 1);
    let total = Number(sp.get("total") || 8);
    let bgHex = sp.get("bg") || "#17181B";
    let accentHex = sp.get("accent") || "#D9432F";
    let authToken: string | undefined;

    // If member exists in Supabase, always pull their real-time stamp count & branding
    const supabase = getServerSupabase();
    if (supabase && sp.get("member")) {
      const { data } = await supabase.rpc("lookup_member_card", {
        p_member_code: memberCode,
      });
      if (data?.ok && data.card) {
        shopName = data.card.business_name || shopName;
        rewardTitle = data.card.reward_title || rewardTitle;
        stamps = typeof data.card.stamps === "number" ? data.card.stamps : stamps;
        total = typeof data.card.stamps_required === "number" ? data.card.stamps_required : total;
        bgHex = data.card.brand_color || bgHex;
        accentHex = data.card.accent_color || accentHex;
        if (data.card.pass_auth_token) authToken = data.card.pass_auth_token;
      }
    }

    const origin =
      process.env.NEXT_PUBLIC_SITE_URL ||
      request.nextUrl.origin ||
      "https://stamply-sepia.vercel.app";

    const { buffer, filename } = buildSignedApplePassBuffer({
      shopName,
      rewardTitle,
      stamps,
      total,
      memberCode,
      bgHex,
      accentHex,
      authToken,
      siteUrl: origin,
    });

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.apple.pkpass",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Failed to generate Apple Wallet pass",
      },
      { status: 500 }
    );
  }
}
