import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server-rpc";
import {
  extractMemberCodeFromSerial,
  verifyPassAuthHeader,
} from "@/lib/wallet/apple-pass";

export async function POST(
  request: NextRequest,
  context: {
    params: Promise<{
      deviceLibraryIdentifier: string;
      passTypeIdentifier: string;
      serialNumber: string;
    }>;
  }
) {
  const { deviceLibraryIdentifier, passTypeIdentifier, serialNumber } =
    await context.params;
  const authHeader = request.headers.get("authorization");
  const memberCode = extractMemberCodeFromSerial(serialNumber);

  const supabase = getServerSupabase();
  let storedToken: string | null = null;
  if (supabase) {
    const { data } = await supabase.rpc("lookup_member_card", {
      p_member_code: memberCode,
    });
    if (data?.ok && data.card?.pass_auth_token) {
      storedToken = data.card.pass_auth_token;
    }
  }

  if (!verifyPassAuthHeader(authHeader, serialNumber, storedToken)) {
    return new NextResponse(null, { status: 401 });
  }

  let pushToken = "";
  try {
    const body = (await request.json()) as { pushToken?: string };
    pushToken = (body.pushToken || "").trim();
  } catch {
    return new NextResponse(null, { status: 400 });
  }

  if (!pushToken) {
    return new NextResponse(null, { status: 400 });
  }

  if (supabase) {
    await supabase.rpc("apple_register_device", {
      p_device_id: deviceLibraryIdentifier,
      p_pass_type_id: passTypeIdentifier,
      p_serial: serialNumber,
      p_member_code: memberCode,
      p_push_token: pushToken,
    });
  }

  return new NextResponse(null, { status: 201 });
}

export async function DELETE(
  request: NextRequest,
  context: {
    params: Promise<{
      deviceLibraryIdentifier: string;
      passTypeIdentifier: string;
      serialNumber: string;
    }>;
  }
) {
  const { deviceLibraryIdentifier, passTypeIdentifier, serialNumber } =
    await context.params;
  const authHeader = request.headers.get("authorization");
  const memberCode = extractMemberCodeFromSerial(serialNumber);

  const supabase = getServerSupabase();
  let storedToken: string | null = null;
  if (supabase) {
    const { data } = await supabase.rpc("lookup_member_card", {
      p_member_code: memberCode,
    });
    if (data?.ok && data.card?.pass_auth_token) {
      storedToken = data.card.pass_auth_token;
    }
  }

  if (!verifyPassAuthHeader(authHeader, serialNumber, storedToken)) {
    return new NextResponse(null, { status: 401 });
  }

  if (supabase) {
    await supabase.rpc("apple_unregister_device", {
      p_device_id: deviceLibraryIdentifier,
      p_pass_type_id: passTypeIdentifier,
      p_serial: serialNumber,
    });
  }

  return new NextResponse(null, { status: 200 });
}
