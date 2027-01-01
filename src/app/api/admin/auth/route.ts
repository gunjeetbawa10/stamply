import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  ADMIN_COOKIE_NAME,
  signAdminToken,
  timingSafeEqualStr,
  verifyAdminRequest,
} from "@/lib/admin-auth";

const DEFAULT_FOUNDER_EMAILS = [
  "gunjeetbawa31@gmail.com",
  "info@saarathiservices.co.uk",
];

function getAllowedAdminEmails(): string[] {
  const envEmail = process.env.SUPER_ADMIN_EMAIL;
  if (!envEmail) return DEFAULT_FOUNDER_EMAILS;
  return [
    ...envEmail
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
    ...DEFAULT_FOUNDER_EMAILS,
  ];
}

export async function GET(request: NextRequest) {
  const session = verifyAdminRequest(request);
  return NextResponse.json(
    {
      authenticated: session.valid,
      email: session.valid ? session.email : null,
      passcodeEnabled: Boolean(process.env.SUPER_ADMIN_PASSCODE),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      passcode?: string;
    };

    const allowedEmails = getAllowedAdminEmails();
    let verifiedEmail: string | null = null;

    // Method 1: Server-side Founder Passcode (configured in Vercel env SUPER_ADMIN_PASSCODE)
    if (body.passcode && process.env.SUPER_ADMIN_PASSCODE) {
      if (timingSafeEqualStr(body.passcode.trim(), process.env.SUPER_ADMIN_PASSCODE.trim())) {
        verifiedEmail = allowedEmails[0];
      } else {
        return NextResponse.json(
          { ok: false, error: "Invalid Super Admin passcode." },
          { status: 401 }
        );
      }
    }

    // Method 2: Real Supabase Auth sign-in + super_admin profile or founder email check
    if (!verifiedEmail && body.email && body.password) {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (!url || !anon) {
        return NextResponse.json(
          { ok: false, error: "Supabase Auth is not configured." },
          { status: 503 }
        );
      }

      const supabase = createClient(url, anon, {
        auth: { persistSession: false, autoRefreshToken: false },
      });

      const { data: authData, error: authErr } =
        await supabase.auth.signInWithPassword({
          email: body.email.trim().toLowerCase(),
          password: body.password,
        });

      if (authErr || !authData.user) {
        return NextResponse.json(
          { ok: false, error: authErr?.message || "Invalid email or password." },
          { status: 401 }
        );
      }

      const userEmail = (authData.user.email || "").toLowerCase();
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", authData.user.id)
        .maybeSingle();

      const isSuperAdmin =
        profile?.role === "super_admin" || allowedEmails.includes(userEmail);

      if (!isSuperAdmin) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "This account does not have Super Admin privileges. Sign in on /login for the Owner Dashboard.",
          },
          { status: 403 }
        );
      }

      verifiedEmail = userEmail;
    }

    if (!verifiedEmail) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Enter your Super Admin Supabase email & password (or configure SUPER_ADMIN_PASSCODE in Vercel).",
        },
        { status: 400 }
      );
    }

    const token = signAdminToken(verifiedEmail);
    const res = NextResponse.json({ ok: true, email: verifiedEmail });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
    return res;
  } catch (err: unknown) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Admin authentication failed",
      },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
