import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server-rpc";

function normalizeScannedCode(raw: string): string {
  const trimmed = raw.trim();
  // Support scanning either bare member code (PR1-4092) or full /card/PR1-4092 URL
  const urlMatch = trimmed.match(/\/card\/([A-Za-z0-9_-]+)/i);
  if (urlMatch) return urlMatch[1].toUpperCase();
  return trimmed.toUpperCase();
}

export async function GET(request: NextRequest) {
  const rawCode = request.nextUrl.searchParams.get("code") || "";
  const memberCode = normalizeScannedCode(rawCode);

  if (!memberCode) {
    return NextResponse.json(
      { ok: false, error: "Missing member code" },
      { status: 400 }
    );
  }

  const supabase = getServerSupabase();
  if (supabase) {
    const { data, error } = await supabase.rpc("lookup_member_card", {
      p_member_code: memberCode,
    });

    if (!error && data) {
      return NextResponse.json(data, { status: data.ok ? 200 : 404 });
    }
  }

  return NextResponse.json(
    {
      ok: false,
      error: `Card "${memberCode}" was not found in Supabase. Make sure the customer joined via /join and the v2 SQL upgrade has been run.`,
    },
    { status: 404 }
  );
}
