import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server-rpc";

export async function GET(
  request: NextRequest,
  context: {
    params: Promise<{
      deviceLibraryIdentifier: string;
      passTypeIdentifier: string;
    }>;
  }
) {
  const { deviceLibraryIdentifier, passTypeIdentifier } = await context.params;
  const sinceParam = request.nextUrl.searchParams.get("passesUpdatedSince");

  let sinceIso: string | null = null;
  if (sinceParam) {
    const epochSec = Number(sinceParam);
    if (!Number.isNaN(epochSec) && epochSec > 0) {
      sinceIso = new Date(epochSec * 1000).toISOString();
    }
  }

  const supabase = getServerSupabase();
  if (!supabase) {
    return new NextResponse(null, { status: 204 });
  }

  const { data, error } = await supabase.rpc("apple_list_updated_passes", {
    p_device_id: deviceLibraryIdentifier,
    p_pass_type_id: passTypeIdentifier,
    p_since: sinceIso,
  });

  if (error || !data || !Array.isArray(data.serialNumbers) || data.serialNumbers.length === 0) {
    return new NextResponse(null, { status: 204 });
  }

  return NextResponse.json(
    {
      serialNumbers: data.serialNumbers,
      lastUpdated: String(data.lastUpdated || Math.floor(Date.now() / 1000)),
    },
    { status: 200 }
  );
}
