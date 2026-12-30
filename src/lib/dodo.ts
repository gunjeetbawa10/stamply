import crypto from "crypto";
import { PlanTier } from "./types";

export type BillingCycle = "monthly" | "annual";

export function isDodoConfigured(): boolean {
  return Boolean(process.env.DODO_PAYMENTS_API_KEY);
}

export function getDodoApiBase(): string {
  return process.env.DODO_PAYMENTS_ENVIRONMENT === "live_mode"
    ? "https://live.dodopayments.com"
    : "https://test.dodopayments.com";
}

export function getDodoProductId(
  plan: PlanTier,
  cycle: BillingCycle,
  founderOffer = false
): string | null {
  if (plan === "free") return null;

  if (founderOffer && plan === "growth") {
    return (
      process.env.DODO_PRODUCT_GROWTH_FOUNDER ||
      process.env.DODO_PRODUCT_GROWTH_MONTHLY ||
      null
    );
  }

  const map: Record<Exclude<PlanTier, "free">, Record<BillingCycle, string | undefined>> = {
    starter: {
      monthly: process.env.DODO_PRODUCT_STARTER_MONTHLY,
      annual: process.env.DODO_PRODUCT_STARTER_ANNUAL,
    },
    growth: {
      monthly: process.env.DODO_PRODUCT_GROWTH_MONTHLY,
      annual: process.env.DODO_PRODUCT_GROWTH_ANNUAL,
    },
    pro: {
      monthly: process.env.DODO_PRODUCT_PRO_MONTHLY,
      annual: process.env.DODO_PRODUCT_PRO_ANNUAL,
    },
  };

  return map[plan]?.[cycle] || null;
}

/**
 * Verifies Standard Webhooks signature (used by Dodo Payments).
 * Format: signed content = `${webhookId}.${webhookTimestamp}.${rawBody}`
 * Signature header may contain space-delimited `v1,<base64>` values.
 */
export function verifyDodoWebhookSignature(
  rawBody: string,
  headers: { id: string; timestamp: string; signature: string },
  secret: string
): boolean {
  if (!headers.id || !headers.timestamp || !headers.signature || !secret) {
    return false;
  }

  // Reject replay attacks older than 5 minutes
  const tsSeconds = Number(headers.timestamp);
  if (!Number.isFinite(tsSeconds)) return false;
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSeconds - tsSeconds) > 300) {
    return false;
  }

  const cleanSecret = secret.startsWith("whsec_") ? secret.slice(6) : secret;
  const keyBytes = Buffer.from(cleanSecret, "base64");
  const signedPayload = `${headers.id}.${headers.timestamp}.${rawBody}`;
  const expectedSig = crypto
    .createHmac("sha256", keyBytes)
    .update(signedPayload)
    .digest("base64");

  const candidates = headers.signature.split(" ").map((entry) => {
    const parts = entry.split(",");
    return parts.length === 2 ? parts[1] : entry;
  });

  return candidates.some((candidate) => {
    const a = Buffer.from(candidate);
    const b = Buffer.from(expectedSig);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  });
}
