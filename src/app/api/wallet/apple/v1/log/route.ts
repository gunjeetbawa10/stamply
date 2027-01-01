import { NextResponse } from "next/server";

export async function POST() {
  // Apple PassKit Web Service client diagnostics endpoint (must return 200 OK)
  return NextResponse.json({ ok: true }, { status: 200 });
}
