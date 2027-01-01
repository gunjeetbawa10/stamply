import { NextRequest, NextResponse } from "next/server";
import {
  buildWelcomeCardEmailHtml,
  isEmailConfigured,
  sendEmail,
} from "@/lib/email";

interface EmailRequestBody {
  type: "welcome_card" | "winback";
  to?: string;
  recipients?: string[];
  firstName?: string;
  shopName?: string;
  rewardTitle?: string;
  memberCode?: string;
  message?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as EmailRequestBody;
    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL ||
      request.nextUrl.origin ||
      "https://stamply-sepia.vercel.app"
    ).replace(/\/$/, "");

    if (!isEmailConfigured()) {
      return NextResponse.json({
        ok: true,
        queued_demo: true,
        message: "RESEND_API_KEY not configured yet — add it in Vercel to send real emails.",
      });
    }

    if (body.type === "welcome_card") {
      if (!body.to || !body.memberCode || !body.shopName) {
        return NextResponse.json(
          { ok: false, error: "Missing recipient, memberCode, or shopName." },
          { status: 400 }
        );
      }

      const cardUrl = `${siteUrl}/card/${encodeURIComponent(body.memberCode)}`;
      const appleWalletUrl = `${siteUrl}/api/wallet/apple?member=${encodeURIComponent(
        body.memberCode
      )}`;

      const result = await sendEmail({
        to: body.to,
        subject: `Your ${body.shopName} loyalty card (${body.memberCode})`,
        html: buildWelcomeCardEmailHtml({
          firstName: body.firstName || "there",
          shopName: body.shopName,
          rewardTitle: body.rewardTitle || "Free reward on a full card",
          memberCode: body.memberCode,
          cardUrl,
          appleWalletUrl,
        }),
      });

      return NextResponse.json(result, { status: result.ok ? 200 : 502 });
    }

    if (body.type === "winback") {
      const recipients = (body.recipients || [])
        .map((r) => r.trim().toLowerCase())
        .filter((r) => r.includes("@"));
      if (recipients.length === 0 || !body.shopName || !body.message) {
        return NextResponse.json(
          { ok: false, error: "No valid email recipients or message provided." },
          { status: 400 }
        );
      }

      let sent = 0;
      let failed = 0;
      for (const recipient of recipients.slice(0, 50)) {
        const res = await sendEmail({
          to: recipient,
          subject: `A note from ${body.shopName}`,
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background:#F4EFE6; padding:32px 16px; color:#17181B;">
              <div style="max-width:520px; margin:0 auto; background:#FBF8F2; border:2px solid #17181B; padding:28px;">
                <p style="font-family:monospace; font-size:11px; letter-spacing:0.14em; text-transform:uppercase; color:#D9432F; margin:0 0 8px;">
                  ${body.shopName} · Regulars Club
                </p>
                <p style="font-size:16px; line-height:1.55; margin:0 0 18px;">
                  ${body.message}
                </p>
                <p style="font-family:monospace; font-size:11px; color:#5B5D63; border-top:1px solid #DDD6C8; padding-top:14px; margin:20px 0 0;">
                  You opted in to hear from ${body.shopName}. Reply STOP to unsubscribe any time.
                </p>
              </div>
            </div>
          `,
        });
        if (res.ok) sent += 1;
        else failed += 1;
      }

      return NextResponse.json({ ok: true, sent, failed });
    }

    return NextResponse.json(
      { ok: false, error: "Unsupported email type." },
      { status: 400 }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Email route failed",
      },
      { status: 500 }
    );
  }
}
