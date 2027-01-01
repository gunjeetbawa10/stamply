import crypto from "node:crypto";
import { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "stamply_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function getSigningSecret(): string {
  return (
    process.env.SUPER_ADMIN_SESSION_SECRET ||
    process.env.DODO_PAYMENTS_WEBHOOK_SECRET ||
    process.env.APPLE_SIGNER_KEY_BASE64 ||
    "stamply-admin-dev-secret-change-me"
  );
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function signAdminToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      email,
      role: "super_admin",
      exp: Date.now() + SESSION_TTL_MS,
    })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyAdminToken(
  token: string | undefined | null
): { valid: boolean; email?: string } {
  if (!token || !token.includes(".")) return { valid: false };
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return { valid: false };

  const expected = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");

  if (!timingSafeEqualStr(sig, expected)) return { valid: false };

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { email?: string; role?: string; exp?: number };
    if (
      parsed.role !== "super_admin" ||
      !parsed.exp ||
      Date.now() > parsed.exp
    ) {
      return { valid: false };
    }
    return { valid: true, email: parsed.email || "admin@stamply.co.uk" };
  } catch {
    return { valid: false };
  }
}

export function verifyAdminRequest(request: NextRequest): {
  valid: boolean;
  email?: string;
} {
  const cookieVal = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminToken(cookieVal);
}
