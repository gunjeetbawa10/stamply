import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server-rpc";
import {
  buildSignedApplePassBuffer,
  extractMemberCodeFromSerial,
  isAppleWalletConfigured,
  verifyPassAuthHeader,
} from "@/lib/wallet/apple-pass";

export async function GET(
  request: NextRequest,
  context: {
    params: Promise<{
      passTypeIdentifier: string;
      serialNumber: string;
    }>;
  }
) {
  if (!isAppleWalletConfigured()) {
    return new NextResponse(null, { status: 503 });
  }

  const { serialNumber } = await context.params;
  const authHeader = request.headers.get("authorization");
  const memberCode = extractMemberCodeFromSerial(serialNumber);

  const supabase = getServerSupabase();
  if (!supabase) {
    return new NextResponse(null, { status: 503 });
  }

  const { data, error } = await supabase.rpc("lookup_member_card", {
    p_member_code: memberCode,
  });

  if (error || !data?.ok || !data.card) {
    return new NextResponse(null, { status: 404 });
  }

  const card = data.card;
  if (!verifyPassAuthHeader(authHeader, serialNumber, card.pass_auth_token)) {
    return new NextResponse(null, { status: 401 });
  }

  const { buffer } = buildSignedApplePassBuffer({
    shopName: card.business_name,
    rewardTitle: card.reward_title,
    stamps: Number(card.stamps || 0),
    total: Number(card.stamps_required || 8),
    memberCode: card.member_code,
    bgHex: card.brand_color || "#17181B",
    accentHex: card.accent_color || "#D9432F",
    serialNumber,
    authToken: card.pass_auth_token,
  });

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.apple.pkpass",
      "Last-Modified": new Date(card.updated_at || Date.now()).toUTCString(),
      "Cache-Control": "no-store",
    },
  });
}
