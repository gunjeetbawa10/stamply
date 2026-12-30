import { NextRequest, NextResponse } from "next/server";
import {
  BillingCycle,
  getDodoApiBase,
  getDodoProductId,
  isDodoConfigured,
} from "@/lib/dodo";
import { PlanTier } from "@/lib/types";

interface CheckoutRequestBody {
  plan: PlanTier;
  billingCycle?: BillingCycle;
  billingCurrency?: "GBP" | "USD" | "EUR" | "CAD";
  founderOffer?: boolean;
  businessId?: string;
  businessSlug?: string;
  customerEmail?: string;
  customerName?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CheckoutRequestBody;
    const plan = body.plan;
    const billingCycle: BillingCycle = body.billingCycle === "annual" ? "annual" : "monthly";

    if (!plan || plan === "free") {
      return NextResponse.json({
        ok: true,
        freePlan: true,
        checkout_url: "/create",
      });
    }

    if (!isDodoConfigured()) {
      return NextResponse.json(
        {
          ok: false,
          demo: true,
          message:
            "Dodo Payments API key is not configured yet. Add DODO_PAYMENTS_API_KEY and your product IDs in Vercel Environment Variables to enable live checkout.",
          fallback_url: "/create",
        },
        { status: 200 }
      );
    }

    const productId = getDodoProductId(plan, billingCycle, Boolean(body.founderOffer));
    if (!productId) {
      return NextResponse.json(
        {
          ok: false,
          demo: true,
          message: `Missing Dodo Product ID env var for ${plan} (${billingCycle}).`,
          fallback_url: "/create",
        },
        { status: 200 }
      );
    }

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      request.headers.get("origin") ||
      "https://stamply.co.uk";

    const returnUrl = `${siteUrl}/dashboard?billing=success&plan=${plan}${
      body.businessId ? `&biz=${encodeURIComponent(body.businessId)}` : ""
    }`;

    const allowedCurrencies = ["GBP", "USD", "EUR", "CAD"] as const;
    const billingCurrency =
      body.billingCurrency && allowedCurrencies.includes(body.billingCurrency)
        ? body.billingCurrency
        : "GBP";

    const dodoPayload: Record<string, unknown> = {
      product_cart: [{ product_id: productId, quantity: 1 }],
      billing_currency: billingCurrency,
      return_url: returnUrl,
      metadata: {
        plan,
        billing_cycle: billingCycle,
        billing_currency: billingCurrency,
        founder_offer: String(Boolean(body.founderOffer)),
        business_id: body.businessId || "",
        business_slug: body.businessSlug || "",
      },
    };

    if (body.customerEmail) {
      dodoPayload.customer = {
        email: body.customerEmail,
        name: body.customerName || "Stamply Merchant",
      };
    }

    const dodoRes = await fetch(`${getDodoApiBase()}/checkouts`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.DODO_PAYMENTS_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dodoPayload),
    });

    if (!dodoRes.ok) {
      const errText = await dodoRes.text();
      return NextResponse.json(
        {
          ok: false,
          error: "Dodo Payments rejected checkout creation",
          details: errText.slice(0, 300),
        },
        { status: 502 }
      );
    }

    const session = (await dodoRes.json()) as {
      session_id?: string;
      checkout_url?: string;
    };

    return NextResponse.json({
      ok: true,
      session_id: session.session_id,
      checkout_url: session.checkout_url,
      environment: process.env.DODO_PAYMENTS_ENVIRONMENT || "test_mode",
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to initialize Dodo checkout",
      },
      { status: 500 }
    );
  }
}
