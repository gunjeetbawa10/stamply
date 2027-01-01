import crypto from "node:crypto";
import http2 from "node:http2";
import { PKPass } from "passkit-generator";
import {
  generateIconPng,
  generateStampStripPng,
  hexToRgb,
} from "@/lib/wallet/png";

export interface ApplePassInput {
  shopName: string;
  rewardTitle: string;
  stamps: number;
  total: number;
  memberCode: string;
  bgHex: string;
  accentHex: string;
  serialNumber?: string;
  authToken?: string;
  siteUrl?: string;
}

function hexToPassRgb(hex: string, fallback: [number, number, number]): string {
  const [r, g, b] = hexToRgb(hex, fallback);
  return `rgb(${r}, ${g}, ${b})`;
}

export function isAppleWalletConfigured(): boolean {
  return Boolean(
    process.env.APPLE_TEAM_ID &&
      process.env.APPLE_PASS_TYPE_ID &&
      process.env.APPLE_SIGNER_CERT_BASE64 &&
      process.env.APPLE_SIGNER_KEY_BASE64 &&
      process.env.APPLE_WWDR_CERT_BASE64
  );
}

export function derivePassAuthToken(serialNumber: string): string {
  const secret =
    process.env.APPLE_PASS_AUTH_SECRET ||
    process.env.APPLE_SIGNER_KEY_BASE64 ||
    "stamply-pass-auth-fallback";
  return crypto
    .createHmac("sha256", secret)
    .update(serialNumber)
    .digest("hex")
    .slice(0, 32);
}

export function verifyPassAuthHeader(
  authHeader: string | null,
  serialNumber: string,
  storedToken?: string | null
): boolean {
  if (!authHeader) return false;
  const match = authHeader.match(/^ApplePass\s+(.+)$/i);
  if (!match) return false;
  const token = match[1].trim();
  const derived = derivePassAuthToken(serialNumber);
  if (token === derived) return true;
  if (storedToken && token === storedToken) return true;
  return false;
}

export function extractMemberCodeFromSerial(serialNumber: string): string {
  const match = serialNumber.match(/(PR1-[A-Z0-9-]+)$/i);
  if (match) return match[1].toUpperCase();
  const parts = serialNumber.split("--");
  if (parts.length >= 2) return parts[parts.length - 1].toUpperCase();
  return serialNumber.toUpperCase();
}

export function buildSignedApplePassBuffer(input: ApplePassInput): {
  buffer: Buffer;
  filename: string;
  serialNumber: string;
} {
  const teamId = process.env.APPLE_TEAM_ID!;
  const passTypeId = process.env.APPLE_PASS_TYPE_ID!;
  const signerCertB64 = process.env.APPLE_SIGNER_CERT_BASE64!;
  const signerKeyB64 = process.env.APPLE_SIGNER_KEY_BASE64!;
  const wwdrB64 = process.env.APPLE_WWDR_CERT_BASE64!;

  const shopName = input.shopName.slice(0, 48);
  const rewardTitle = input.rewardTitle.slice(0, 64);
  const stamps = Math.max(0, Math.min(20, input.stamps));
  const total = Math.max(3, Math.min(20, input.total));
  const memberCode = input.memberCode.toUpperCase().slice(0, 24);
  const slug =
    shopName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") ||
    "stamply-card";
  const serialNumber = input.serialNumber || `${slug}--${memberCode}`;
  const authToken = input.authToken || derivePassAuthToken(serialNumber);

  const siteUrl = (
    input.siteUrl ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://stamply-sepia.vercel.app"
  ).replace(/\/$/, "");

  const passJson: Record<string, unknown> = {
    formatVersion: 1,
    passTypeIdentifier: passTypeId,
    teamIdentifier: teamId,
    organizationName: shopName,
    description: `${shopName} Loyalty Card`,
    serialNumber,
    logoText: shopName,
    backgroundColor: hexToPassRgb(input.bgHex, [23, 24, 27]),
    foregroundColor: "rgb(244, 239, 230)",
    labelColor: "rgb(198, 192, 182)",
    // Enables live over-the-air stamp updates directly in Apple Wallet
    webServiceURL: `${siteUrl}/api/wallet/apple`,
    authenticationToken: authToken,
    storeCard: {
      headerFields: [
        {
          key: "stamps",
          label: "STAMPS",
          value: `${stamps} / ${total}`,
          changeMessage: "You now have %@ stamps!",
        },
      ],
      secondaryFields: [
        {
          key: "reward",
          label: "NEXT REWARD",
          value: rewardTitle,
        },
      ],
      auxiliaryFields: [
        {
          key: "remaining",
          label: "STATUS",
          value: stamps >= total ? "Reward Ready!" : `${total - stamps} left`,
          changeMessage: "Card status: %@",
        },
        {
          key: "card_id",
          label: "CARD ID",
          value: memberCode,
        },
      ],
      backFields: [
        {
          key: "live_card",
          label: "LIVE WEB CARD",
          value: `${siteUrl}/card/${memberCode}`,
        },
        {
          key: "about",
          label: "HOW IT WORKS",
          value: `Show this pass at ${shopName} to collect a stamp on every visit. ${total} stamps unlocks: ${rewardTitle}.`,
        },
        {
          key: "privacy",
          label: "PRIVACY",
          value:
            "Zero personal data is stored on this pass barcode. Powered by Stamply (stamply.co.uk).",
        },
      ],
    },
    barcodes: [
      {
        format: "PKBarcodeFormatQR",
        message: memberCode,
        messageEncoding: "iso-8859-1",
        altText: memberCode,
      },
    ],
  };

  const buffers: Record<string, Buffer> = {
    "pass.json": Buffer.from(JSON.stringify(passJson)),
    "icon.png": generateIconPng(29, input.bgHex, input.accentHex),
    "icon@2x.png": generateIconPng(58, input.bgHex, input.accentHex),
    "logo.png": generateIconPng(50, input.bgHex, input.accentHex),
    "logo@2x.png": generateIconPng(100, input.bgHex, input.accentHex),
    "strip.png": generateStampStripPng(375, 123, stamps, total, input.accentHex),
    "strip@2x.png": generateStampStripPng(
      750,
      246,
      stamps,
      total,
      input.accentHex
    ),
  };

  const pass = new PKPass(buffers, {
    wwdr: Buffer.from(wwdrB64, "base64"),
    signerCert: Buffer.from(signerCertB64, "base64"),
    signerKey: Buffer.from(signerKeyB64, "base64"),
  });

  return {
    buffer: pass.getAsBuffer(),
    filename: `${slug}.pkpass`,
    serialNumber,
  };
}

/**
 * Sends a silent APNs HTTP/2 push to registered iPhones using the Pass Type ID certificate
 * so Apple Wallet immediately pulls the newly stamped .pkpass over the air.
 */
export async function sendAppleWalletPushUpdates(
  pushTokens: string[]
): Promise<{ sent: number; failed: number }> {
  if (!pushTokens.length || !isAppleWalletConfigured()) {
    return { sent: 0, failed: 0 };
  }

  const cert = Buffer.from(process.env.APPLE_SIGNER_CERT_BASE64!, "base64");
  const key = Buffer.from(process.env.APPLE_SIGNER_KEY_BASE64!, "base64");
  const passTypeId = process.env.APPLE_PASS_TYPE_ID!;

  let sent = 0;
  let failed = 0;

  await new Promise<void>((resolve) => {
    const client = http2.connect("https://api.push.apple.com:443", {
      cert,
      key,
    });

    const timeout = setTimeout(() => {
      try {
        client.close();
      } catch {
        // ignore
      }
      resolve();
    }, 4500);

    client.on("error", () => {
      failed += pushTokens.length;
      clearTimeout(timeout);
      resolve();
    });

    let remaining = pushTokens.length;
    const doneOne = () => {
      remaining -= 1;
      if (remaining <= 0) {
        clearTimeout(timeout);
        client.close();
        resolve();
      }
    };

    for (const token of pushTokens) {
      const req = client.request({
        ":method": "POST",
        ":path": `/3/device/${encodeURIComponent(token)}`,
        "apns-topic": passTypeId,
        "apns-push-type": "background",
      });
      req.on("response", (headers) => {
        const status = Number(headers[":status"] || 500);
        if (status >= 200 && status < 300) sent += 1;
        else failed += 1;
      });
      req.on("error", () => {
        failed += 1;
        doneOne();
      });
      req.on("end", () => doneOne());
      req.end("{}");
    }
  });

  return { sent, failed };
}
