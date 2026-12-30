import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { verifyDodoWebhookSignature } from "@/lib/dodo";

interface DodoWebhookPayload {
  type?: string;
  business_id?: string;
  timestamp?: string;
  data?: {
    subscription_id?: string;
    payment_id?: string;
    customer?: {
      customer_id?: string;
      email?: string;
    };
    metadata?: {
      business_id?: string;
      business_slug?: string;
      plan?: string;
      founder_offer?: string;
    };
    status?: string;
  };
}

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.DODO_PAYMENTS_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "DODO_PAYMENTS_WEBHOOK_SECRET is not configured" },
      { status: 500 }
    );
  }

  const rawBody = await request.text();
  const webhookId = request.headers.get("webhook-id") || "";
  const webhookTimestamp = request.headers.get("webhook-timestamp") || "";
  const webhookSignature = request.headers.get("webhook-signature") || "";

  const isValid = verifyDodoWebhookSignature(
    rawBody,
    { id: webhookId, timestamp: webhookTimestamp, signature: webhookSignature },
    webhookSecret
  );

  if (!isValid) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let payload: DodoWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as DodoWebhookPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const eventType = payload.type || "unknown";
  const meta = payload.data?.metadata || {};
  const targetPlan = meta.plan;
  const businessSlug = meta.business_slug;
  const businessId = meta.business_id;
  const subscriptionId = payload.data?.subscription_id || null;
  const customerId = payload.data?.customer?.customer_id || null;

  const supabase = getSupabaseAdmin();
  if (supabase) {
    // 1. Log billing event for audit trail (idempotent on webhook_id)
    await supabase.from("billing_events").upsert(
      {
        webhook_id: webhookId || `evt-${Date.now()}`,
        event_type: eventType,
        business_slug: businessSlug || null,
        dodo_subscription_id: subscriptionId,
        dodo_customer_id: customerId,
        plan: targetPlan || null,
        payload,
      },
      { onConflict: "webhook_id" }
    );

    // 2. Apply subscription lifecycle changes to the business
    const matchColumn = businessId ? "id" : businessSlug ? "slug" : null;
    const matchValue = businessId || businessSlug || null;

    if (matchColumn && matchValue) {
      if (
        eventType === "subscription.active" ||
        eventType === "subscription.renewed" ||
        eventType === "payment.succeeded"
      ) {
        const updateData: Record<string, unknown> = {
          status: "active",
          dodo_subscription_status: "active",
          dodo_subscription_id: subscriptionId,
          dodo_customer_id: customerId,
        };
        if (targetPlan && ["free", "starter", "growth", "pro"].includes(targetPlan)) {
          updateData.plan = targetPlan;
        }
        if (meta.founder_offer === "true") {
          updateData.founder_rate_locked = true;
        }
        await supabase.from("businesses").update(updateData).eq(matchColumn, matchValue);
      } else if (
        eventType === "subscription.cancelled" ||
        eventType === "subscription.expired" ||
        eventType === "subscription.failed"
      ) {
        await supabase
          .from("businesses")
          .update({
            dodo_subscription_status: eventType.replace("subscription.", ""),
            plan: eventType === "subscription.expired" ? "free" : undefined,
          })
          .eq(matchColumn, matchValue);
      }
    }
  }

  return NextResponse.json({ received: true, event: eventType }, { status: 200 });
}
