import { NextRequest, NextResponse } from "next/server";
import { PKPass } from "passkit-generator";
import {
  generateIconPng,
  generateStampStripPng,
  hexToRgb,
} from "@/lib/wallet/png";

function hexToPassRgb(hex: string, fallback: [number, number, number]): string {
  const [r, g, b] = hexToRgb(hex, fallback);
  return `rgb(${r}, ${g}, ${b})`;
}

export async function GET(request: NextRequest) {
  const teamId = process.env.APPLE_TEAM_ID;
  const passTypeId = process.env.APPLE_PASS_TYPE_ID;
  const signerCertB64 = process.env.APPLE_SIGNER_CERT_BASE64;
  const signerKeyB64 = process.env.APPLE_SIGNER_KEY_BASE64;
  const wwdrB64 = process.env.APPLE_WWDR_CERT_BASE64;

  if (!teamId || !passTypeId || !signerCertB64 || !signerKeyB64 || !wwdrB64) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Apple Wallet signing certificates are not configured in environment variables yet.",
      },
      { status: 503 }
    );
  }

  try {
    const sp = request.nextUrl.searchParams;
    const shopName = (sp.get("shop") || "Amber Roast Coffee").slice(0, 48);
    const rewardTitle = (sp.get("reward") || "One free coffee on the house").slice(0, 64);
    const stamps = Math.max(0, Math.min(20, Number(sp.get("stamps") || 1)));
    const total = Math.max(3, Math.min(20, Number(sp.get("total") || 8)));
    const memberCode = (sp.get("member") || "PR1-4092").slice(0, 24);
    const bgHex = sp.get("bg") || "#17181B";
    const accentHex = sp.get("accent") || "#D9432F";
    const slug = shopName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "stamply-card";

    const passJson = {
      formatVersion: 1,
      passTypeIdentifier: passTypeId,
      teamIdentifier: teamId,
      organizationName: shopName,
      description: `${shopName} Loyalty Card`,
      serialNumber: `${slug}-${memberCode}`,
      logoText: shopName,
      backgroundColor: hexToPassRgb(bgHex, [23, 24, 27]),
      foregroundColor: "rgb(244, 239, 230)",
      labelColor: "rgb(198, 192, 182)",
      storeCard: {
        headerFields: [
          {
            key: "stamps",
            label: "STAMPS",
            value: `${stamps} / ${total}`,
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
          },
          {
            key: "card_id",
            label: "CARD ID",
            value: memberCode,
          },
        ],
        backFields: [
          {
            key: "about",
            label: "HOW IT WORKS",
            value: `Show this pass at ${shopName} to collect a stamp on every visit. ${total} stamps unlocks: ${rewardTitle}.`,
          },
          {
            key: "privacy",
            label: "PRIVACY",
            value: "Zero personal data is stored on this pass barcode. Powered by Stamply (stamply.co.uk).",
          },
        ],
      },
      // Privacy-first QR barcode: contains ONLY opaque member card ID (zero PII)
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
      "icon.png": generateIconPng(29, bgHex, accentHex),
      "icon@2x.png": generateIconPng(58, bgHex, accentHex),
      "logo.png": generateIconPng(50, bgHex, accentHex),
      "logo@2x.png": generateIconPng(100, bgHex, accentHex),
      "strip.png": generateStampStripPng(375, 123, stamps, total, accentHex),
      "strip@2x.png": generateStampStripPng(750, 246, stamps, total, accentHex),
    };

    const pass = new PKPass(buffers, {
      wwdr: Buffer.from(wwdrB64, "base64"),
      signerCert: Buffer.from(signerCertB64, "base64"),
      signerKey: Buffer.from(signerKeyB64, "base64"),
    });

    const pkpassBuffer = pass.getAsBuffer();

    return new NextResponse(new Uint8Array(pkpassBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.apple.pkpass",
        "Content-Disposition": `attachment; filename="${slug}.pkpass"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to generate Apple Wallet pass",
      },
      { status: 500 }
    );
  }
}
