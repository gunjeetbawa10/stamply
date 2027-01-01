import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server-rpc";
import { sendAppleWalletPushUpdates } from "@/lib/wallet/apple-pass";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      memberCode?: string;
      businessSlug?: string;
      action?: "stamp" | "redeem";
      idempotencyKey?: string;
    };

    const rawCode = (body.memberCode || "").trim();
    const urlMatch = rawCode.match(/\/card\/([A-Za-z0-9_-]+)/i);
    const memberCode = (urlMatch ? urlMatch[1] : rawCode).toUpperCase();
    const action = body.action === "redeem" ? "redeem" : "stamp";
    const idempotencyKey =
      body.idempotencyKey || `${memberCode}-${action}-${Date.now()}`;

    if (!memberCode) {
      return NextResponse.json(
        { ok: false, error: "Member code is required." },
        { status: 400 }
      );
    }

    const supabase = getServerSupabase();
    if (!supabase) {
      return NextResponse.json(
        { ok: false, error: "Supabase is not configured." },
        { status: 503 }
      );
    }

    const { data, error } = await supabase.rpc("scanner_stamp_member", {
      p_member_code: memberCode,
      p_business_slug: body.businessSlug || null,
      p_action: action,
      p_idempotency_key: idempotencyKey,
    });

    if (error) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Scanner database function not found yet. Run supabase/upgrade_v2.sql in Supabase SQL Editor.",
          details: error.message,
        },
        { status: 500 }
      );
    }

    if (!data?.ok) {
      const status = data?.duplicate_window ? 429 : 400;
      return NextResponse.json(data, { status });
    }

    // Trigger real over-the-air Apple Wallet update via APNs HTTP/2 if registered
    const pushTokens: string[] = Array.isArray(data.push_tokens)
      ? data.push_tokens
      : [];
    let pushResult = { sent: 0, failed: 0 };
    if (pushTokens.length > 0) {
      pushResult = await sendAppleWalletPushUpdates(pushTokens);
    }

    return NextResponse.json({
      ...data,
      apple_push_sent: pushResult.sent,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to record stamp",
      },
      { status: 500 }
    );
  }
}
