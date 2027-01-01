export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

export interface SendEmailInput {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
}

export async function sendEmail(input: SendEmailInput): Promise<{
  ok: boolean;
  provider: "resend" | "not_configured";
  id?: string;
  error?: string;
}> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return {
      ok: false,
      provider: "not_configured",
      error: "RESEND_API_KEY is not configured yet.",
    };
  }

  const from =
    process.env.RESEND_FROM_EMAIL || "Stamply <cards@stamply.co.uk>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(input.to) ? input.to : [input.to],
        subject: input.subject,
        html: input.html,
        reply_to: input.replyTo,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return {
        ok: false,
        provider: "resend",
        error: errText.slice(0, 240),
      };
    }

    const data = (await res.json()) as { id?: string };
    return { ok: true, provider: "resend", id: data.id };
  } catch (err: unknown) {
    return {
      ok: false,
      provider: "resend",
      error: err instanceof Error ? err.message : "Email send failed",
    };
  }
}

export function buildWelcomeCardEmailHtml(opts: {
  firstName: string;
  shopName: string;
  rewardTitle: string;
  memberCode: string;
  cardUrl: string;
  appleWalletUrl: string;
}): string {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background:#F4EFE6; padding:32px 16px; color:#17181B;">
      <div style="max-width:520px; margin:0 auto; background:#FBF8F2; border:2px solid #17181B; padding:28px;">
        <p style="font-family:monospace; font-size:11px; letter-spacing:0.14em; text-transform:uppercase; color:#D9432F; margin:0 0 8px;">
          ${opts.shopName} · Official Loyalty Card
        </p>
        <h1 style="font-size:26px; margin:0 0 12px; line-height:1.15;">
          You're in, ${opts.firstName}.
        </h1>
        <p style="font-size:15px; color:#5B5D63; line-height:1.55; margin:0 0 20px;">
          Keep your loyalty card handy on your phone — no app to download, no paper cards lost in the wash. Reward: <strong>${opts.rewardTitle}</strong>.
        </p>
        <div style="margin:24px 0;">
          <a href="${opts.cardUrl}" style="display:inline-block; background:#D9432F; color:#F4EFE6; text-decoration:none; padding:12px 20px; font-weight:600; font-size:14px; margin-right:8px;">
            Open Live Card (${opts.memberCode})
          </a>
          <a href="${opts.appleWalletUrl}" style="display:inline-block; background:#17181B; color:#F4EFE6; text-decoration:none; padding:12px 20px; font-weight:600; font-size:14px;">
            Add to Apple Wallet
          </a>
        </div>
        <p style="font-family:monospace; font-size:11px; color:#5B5D63; border-top:1px solid #DDD6C8; padding-top:14px; margin:20px 0 0;">
          Card ID: ${opts.memberCode} · Powered by Stamply (Built in Preston)
        </p>
      </div>
    </div>
  `;
}
