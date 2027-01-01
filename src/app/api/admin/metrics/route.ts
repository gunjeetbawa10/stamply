import { NextRequest, NextResponse } from "next/server";
import { getDodoApiBase, isDodoConfigured } from "@/lib/dodo";
import { verifyAdminRequest } from "@/lib/admin-auth";

interface DodoPaymentItem {
  payment_id: string;
  status: string;
  total_amount: number;
  currency: string;
  created_at: string;
  invoice_url?: string;
  customer?: { name?: string; email?: string };
  metadata?: { plan?: string; business_slug?: string };
}

interface DodoSubscriptionItem {
  subscription_id: string;
  status: string;
  recurring_pre_tax_amount?: number;
  currency?: string;
  payment_frequency_interval?: string;
  created_at?: string;
  customer?: { name?: string; email?: string };
  metadata?: { plan?: string; business_slug?: string };
}

export async function GET(request: NextRequest) {
  const adminSession = verifyAdminRequest(request);
  if (!adminSession.valid) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized — Super Admin sign-in required." },
      { status: 401 }
    );
  }

  if (!isDodoConfigured()) {
    return NextResponse.json({
      ok: true,
      source: "demo",
      totalRevenueGbp: 0,
      mrrGbp: 0,
      recurringCount: 0,
      newPayments7d: 0,
      recentPayments: [],
    });
  }

  try {
    const headers = {
      Authorization: `Bearer ${process.env.DODO_PAYMENTS_API_KEY}`,
    };
    const base = getDodoApiBase();

    const [payRes, subRes] = await Promise.all([
      fetch(`${base}/payments?page_size=50`, { headers, cache: "no-store" }),
      fetch(`${base}/subscriptions?page_size=50`, { headers, cache: "no-store" }),
    ]);

    const payData = payRes.ok ? ((await payRes.json()) as { items?: DodoPaymentItem[] }) : { items: [] };
    const subData = subRes.ok ? ((await subRes.json()) as { items?: DodoSubscriptionItem[] }) : { items: [] };

    const allPayments = payData.items || [];
    // Filter to GBP / Stamply payments so other projects on same Dodo account don't distort Stamply numbers
    const stamplyPayments = allPayments.filter(
      (p) => p.currency === "GBP" || Boolean(p.metadata?.business_slug)
    );

    const succeededPayments = stamplyPayments.filter((p) => p.status === "succeeded");
    const totalRevenuePence = succeededPayments.reduce((sum, p) => sum + (p.total_amount || 0), 0);

    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const newPayments7d = succeededPayments.filter(
      (p) => new Date(p.created_at).getTime() >= sevenDaysAgo
    ).length;

    const allSubs = subData.items || [];
    const stamplyActiveSubs = allSubs.filter(
      (s) =>
        s.status === "active" &&
        (s.currency === "GBP" || Boolean(s.metadata?.business_slug))
    );

    const mrrPence = stamplyActiveSubs.reduce((sum, s) => {
      const amount = s.recurring_pre_tax_amount || 0;
      const monthly = s.payment_frequency_interval === "Year" ? Math.round(amount / 12) : amount;
      return sum + monthly;
    }, 0);

    return NextResponse.json({
      ok: true,
      source: "dodo_live",
      totalRevenueGbp: Number((totalRevenuePence / 100).toFixed(2)),
      mrrGbp: Number((mrrPence / 100).toFixed(2)),
      recurringCount: stamplyActiveSubs.length,
      newPayments7d,
      recentPayments: stamplyPayments.slice(0, 8).map((p) => ({
        id: p.payment_id,
        status: p.status,
        amountGbp: Number(((p.total_amount || 0) / 100).toFixed(2)),
        currency: p.currency,
        customerName: p.customer?.name || "Unknown",
        customerEmail: p.customer?.email || "",
        plan: p.metadata?.plan || "custom",
        businessSlug: p.metadata?.business_slug || "",
        createdAt: p.created_at,
        invoiceUrl: p.invoice_url || null,
      })),
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to fetch Dodo metrics",
      },
      { status: 500 }
    );
  }
}
