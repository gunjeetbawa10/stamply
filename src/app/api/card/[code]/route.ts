import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server-rpc";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const memberCode = decodeURIComponent(code || "").trim().toUpperCase();

  if (!memberCode) {
    return NextResponse.json(
      { ok: false, error: "Invalid card code" },
      { status: 400 }
    );
  }

  const supabase = getServerSupabase();
  if (supabase) {
    const { data, error } = await supabase.rpc("lookup_member_card", {
      p_member_code: memberCode,
    });
    if (!error && data?.ok) {
      return NextResponse.json(data, {
        headers: { "Cache-Control": "no-store" },
      });
    }
  }

  return NextResponse.json(
    { ok: false, error: "Card not found" },
    { status: 404 }
  );
}
