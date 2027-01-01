import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server-rpc";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      businessSlug?: string;
      pin?: string;
    };

    const businessSlug = (body.businessSlug || "").trim();
    const pin = (body.pin || "").trim();

    if (!businessSlug || !pin) {
      return NextResponse.json(
        { ok: false, error: "Shop and 4-digit staff PIN are required." },
        { status: 400 }
      );
    }

    const supabase = getServerSupabase();
    if (supabase) {
      const { data, error } = await supabase.rpc("verify_staff_pin", {
        p_business_slug: businessSlug,
        p_pin: pin,
      });

      if (!error && data) {
        return NextResponse.json(data, { status: data.ok ? 200 : 401 });
      }

      // If the v2 SQL migration hasn't been run yet, fall back to direct business lookup + pilot PIN 1234
      const { data: biz } = await supabase
        .from("businesses")
        .select("id, name, slug, reward_title, stamps_required, brand_color, accent_color, owner_name")
        .eq("slug", businessSlug)
        .maybeSingle();

      if (biz && pin === "1234") {
        return NextResponse.json({
          ok: true,
          staff_name: biz.owner_name || "Counter Staff",
          role: "owner",
          business: biz,
          fallback_mode: true,
        });
      }
    }

    if (pin === "1234") {
      return NextResponse.json({
        ok: true,
        staff_name: "Counter Staff",
        role: "owner",
        business: {
          id: `biz-${businessSlug}`,
          name: businessSlug
            .split("-")
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" "),
          slug: businessSlug,
          reward_title: "One free coffee on the house",
          stamps_required: 8,
          brand_color: "#17181B",
          accent_color: "#D9432F",
        },
        demo: true,
      });
    }

    return NextResponse.json(
      { ok: false, error: "Invalid PIN. Pilot default PIN is 1234." },
      { status: 401 }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "PIN verification failed",
      },
      { status: 500 }
    );
  }
}
