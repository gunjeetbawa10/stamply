"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, KeyRound, Lock } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { loadState, saveState } from "@/lib/store";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function RegisterPage() {
  const router = useRouter();
  const [inviteCode, setInviteCode] = useState("");
  const [codeVerified, setCodeVerified] = useState(false);
  const [matchedBizName, setMatchedBizName] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerifyCode = async () => {
    setError("");
    const normalized = inviteCode.trim().toUpperCase();
    if (!normalized) {
      setError("Please enter an invite code.");
      return;
    }

    if (isSupabaseConfigured()) {
      const supabase = createClient();
      if (supabase) {
        const { data, error: rpcErr } = await supabase.rpc("validate_invite_code", {
          input_code: normalized,
        });
        if (rpcErr || !data?.valid) {
          setError("Invalid, expired, or fully redeemed invite code.");
          return;
        }
        setCodeVerified(true);
        return;
      }
    }

    const state = loadState();
    const match = state.inviteCodes.find(
      (c) =>
        c.code.toUpperCase() === normalized &&
        c.isActive &&
        c.usesCount < c.maxUses
    );

    if (!match) {
      setError("Invalid, disabled, or fully used invite code.");
      setCodeVerified(false);
      return;
    }

    setCodeVerified(true);
    if (match.businessId) {
      const biz = state.businesses.find((b) => b.id === match.businessId);
      if (biz) {
        setMatchedBizName(biz.name);
        setBusinessName(biz.name);
      }
    } else {
      setMatchedBizName(null);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeVerified) {
      setError("Verify a valid invite code first.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        if (supabase) {
          const { error: signUpErr } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: { full_name: fullName, business_name: businessName, invite_code: inviteCode },
            },
          });
          if (signUpErr) throw signUpErr;
          router.push("/dashboard");
          return;
        }
      }

      const state = loadState();
      const normalized = inviteCode.trim().toUpperCase();
      const codeIndex = state.inviteCodes.findIndex(
        (c) => c.code.toUpperCase() === normalized
      );

      let targetBusinessId = state.inviteCodes[codeIndex]?.businessId || null;

      if (!targetBusinessId) {
        targetBusinessId = `biz-${Date.now()}`;
        state.businesses.unshift({
          id: targetBusinessId,
          name: businessName || "New Local Shop",
          slug: (businessName || "new-shop").toLowerCase().replace(/\s+/g, "-"),
          category: "Coffee Shop",
          brandColor: "#17181B",
          accentColor: "#D9432F",
          logoEmoji: "",
          rewardTitle: "One free coffee on the house",
          stampsRequired: 8,
          activePasses: 0,
          totalStamps: 0,
          status: "pilot",
          plan: "starter",
          createdAt: new Date().toISOString().slice(0, 10),
        });
      }

      if (codeIndex !== -1) {
        const updatedCode = { ...state.inviteCodes[codeIndex] };
        updatedCode.usesCount += 1;
        if (updatedCode.usesCount >= updatedCode.maxUses) {
          updatedCode.isActive = false;
        }
        state.inviteCodes[codeIndex] = updatedCode;
      }

      state.session = {
        id: `usr-${Date.now()}`,
        email,
        fullName,
        role: "merchant",
        businessId: targetBusinessId,
      };
      saveState(state);
      router.push("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <SiteHeader />
      <main className="flex-1 flex flex-col justify-center items-center px-6 py-12">
        <div className="w-full max-w-md bg-[var(--surface)] border-2 border-[var(--ink)] p-8 shadow-[8px_8px_0px_#DDD6C8]">
        <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--accent)] mb-3">
          <Lock className="w-3.5 h-3.5" strokeWidth={1.5} /> Invite code required
        </p>

        <h1 className="font-display text-3xl font-medium">Activate your shop</h1>
        <p className="text-sm text-[var(--ink-muted)] mt-1">
          Public sign-ups are closed while we run our pilot. Enter a Super Admin invite code below.
        </p>

        <div className="mt-6">
          <label className="block text-xs font-medium text-[var(--ink)] mb-1.5">
            Invite code *
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <KeyRound className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => {
                  setInviteCode(e.target.value.toUpperCase());
                  setCodeVerified(false);
                }}
                placeholder="EARLY-ACCESS-01"
                className="w-full pl-9 pr-3 py-2.5 bg-[var(--paper)] border border-[var(--rule)] font-mono text-sm uppercase text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
              />
            </div>
            <button
              type="button"
              onClick={handleVerifyCode}
              className="px-4 py-2.5 bg-[var(--ink)] text-[var(--chalk)] text-xs font-medium cursor-pointer"
            >
              Verify
            </button>
          </div>
          <p className="font-mono text-[11px] text-[var(--ink-muted)] mt-2">
            Demo codes: EARLY-ACCESS-01 · PILOT-COFFEE-26
          </p>
        </div>

        {codeVerified && (
          <div className="mt-4 px-3 py-2.5 border border-[var(--success)] text-xs text-[var(--success)] flex items-center gap-2 font-medium">
            <Check className="w-4 h-4 shrink-0" strokeWidth={2} />
            <span>
              Code verified.{" "}
              {matchedBizName ? `Linked to ${matchedBizName}.` : "Ready to create your shop."}
            </span>
          </div>
        )}

        <form onSubmit={handleRegister} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--ink)] mb-1.5">
              Your full name
            </label>
            <input
              type="text"
              required
              disabled={!codeVerified}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Sam Taylor"
              className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--rule)] text-sm text-[var(--ink)] disabled:opacity-45 focus:outline-none focus:border-[var(--ink)]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--ink)] mb-1.5">
              Shop name
            </label>
            <input
              type="text"
              required
              disabled={!codeVerified || Boolean(matchedBizName)}
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Mill & Bean Coffee"
              className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--rule)] text-sm text-[var(--ink)] disabled:opacity-45 focus:outline-none focus:border-[var(--ink)]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--ink)] mb-1.5">
              Work email
            </label>
            <input
              type="email"
              required
              disabled={!codeVerified}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@millandbean.co.uk"
              className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--rule)] text-sm text-[var(--ink)] disabled:opacity-45 focus:outline-none focus:border-[var(--ink)]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--ink)] mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              disabled={!codeVerified}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--rule)] text-sm text-[var(--ink)] disabled:opacity-45 focus:outline-none focus:border-[var(--ink)]"
            />
          </div>

          {error && (
            <p className="text-xs text-[var(--accent)] border border-[var(--accent)] px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!codeVerified || loading}
            className="w-full py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-45 cursor-pointer"
          >
            {loading ? "Creating account…" : "Complete registration"}{" "}
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[var(--ink-muted)]">
          Already registered?{" "}
          <Link href="/login" className="text-[var(--accent)] hover:underline">
            Sign in
          </Link>
        </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
