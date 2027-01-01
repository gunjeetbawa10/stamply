"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Check, Smartphone } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import {
  CardDesignStyle,
  WalletPassPreview,
} from "@/components/WalletPassPreview";
import { loadState, saveState } from "@/lib/store";
import { Business } from "@/lib/types";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

const DOMAIN_TYPOS: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmal.com": "gmail.com",
  "hotmial.com": "hotmail.com",
  "yaho.com": "yahoo.com",
  "outlok.com": "outlook.com",
  "icloud.co": "icloud.com",
};

function getEmailSuggestion(email: string): string | null {
  const parts = email.trim().toLowerCase().split("@");
  if (parts.length !== 2) return null;
  const fixed = DOMAIN_TYPOS[parts[1]];
  return fixed ? `${parts[0]}@${fixed}` : null;
}

function DynamicShopJoinContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || "amber-roast";

  const [business, setBusiness] = useState<Business | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [joined, setJoined] = useState(false);
  const [isReturning, setIsReturning] = useState(false);
  const [memberCode, setMemberCode] = useState("PR1-4092");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadBiz() {
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        if (supabase) {
          const { data } = await supabase
            .from("businesses")
            .select("*")
            .eq("slug", slug)
            .maybeSingle();
          if (data) {
            setBusiness({
              id: data.id,
              name: data.name,
              slug: data.slug,
              category: data.category,
              brandColor: data.brand_color,
              accentColor: data.accent_color,
              logoEmoji: "",
              logoUrl: data.logo_url || undefined,
              photoUrl: data.photo_url || undefined,
              designId: data.design_id || "classic",
              rewardTitle: data.reward_title,
              stampsRequired: data.stamps_required,
              activePasses: data.active_passes,
              totalStamps: data.total_stamps,
              status: data.status,
              plan: data.plan || "free",
              createdAt: data.created_at,
            });
            return;
          }
        }
      }

      const state = loadState();
      const found =
        state.businesses.find((b) => b.slug === slug) || state.businesses[0];
      setBusiness(found || null);
    }
    loadBiz();
  }, [slug]);

  const suggestion = getEmailSuggestion(email);
  const shopName = business?.name || "Amber Roast Coffee";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitting(true);

    try {
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        if (supabase) {
          const { data } = await supabase.rpc("join_loyalty_card", {
            p_business_slug: slug,
            p_name: name.trim(),
            p_email: email.trim().toLowerCase(),
            p_phone: phone.trim(),
            p_marketing_opt_in: marketingOptIn,
            p_wallet_type: "apple",
          });
          if (data?.ok) {
            const issuedCode = data.member_code || "PR1-4092";
            setMemberCode(issuedCode);
            setIsReturning(Boolean(data.returning));
            setJoined(true);
            // Fire-and-forget welcome card email (works automatically once RESEND_API_KEY is added)
            fetch("/api/email/send", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                type: "welcome_card",
                to: email.trim().toLowerCase(),
                firstName: name.trim().split(" ")[0],
                shopName,
                rewardTitle: business?.rewardTitle || "One free coffee on the house",
                memberCode: issuedCode,
              }),
            }).catch(() => {});
            return;
          }
        }
      }

      const state = loadState();
      const targetBiz =
        state.businesses.find((b) => b.slug === slug) || state.businesses[0];
      const targetBizId = targetBiz?.id || "biz-amber-roast";
      const cleanEmail = email.trim().toLowerCase();

      const existing = state.customers.find(
        (c) =>
          c.businessId === targetBizId &&
          c.contact.toLowerCase().includes(cleanEmail)
      );

      if (existing) {
        setIsReturning(true);
        setJoined(true);
        return;
      }

      state.customers.unshift({
        id: `cust-${Date.now()}`,
        businessId: targetBizId,
        name: name.trim(),
        contact: phone.trim() ? `${cleanEmail} · ${phone.trim()}` : cleanEmail,
        stamps: 1,
        totalVisits: 1,
        rewardsRedeemed: 0,
        walletType: "apple",
        lastVisitDaysAgo: 0,
      });

      if (targetBiz) {
        targetBiz.activePasses += 1;
        targetBiz.totalStamps += 1;
      }
      saveState(state);
      setIsReturning(false);
      setJoined(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <SiteHeader />
      <main className="flex-1 px-5 py-12 flex flex-col items-center justify-center">
        <div className="w-full max-w-md">
          {!joined ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[var(--surface)] border-2 border-[var(--ink)] p-7 sm:p-8 shadow-[8px_8px_0px_#DDD6C8]"
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] mb-2">
                {shopName} · Official Wallet Pass
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-medium leading-tight">
                Get your {shopName} card.
              </h1>
              <p className="text-sm text-[var(--ink-muted)] mt-2">
                Takes 30 seconds. Less time than deciding what to order.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--ink)] mb-1.5">
                    First name <span className="text-[var(--accent)]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your first name"
                    className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--ink)] mb-1.5">
                    Email, so we can send your card link{" "}
                    <span className="text-[var(--accent)]">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  />
                  {suggestion && (
                    <p className="mt-1.5 text-xs text-[var(--accent)]">
                      That email looks like it forgot its trainers. Did you mean{" "}
                      <button
                        type="button"
                        onClick={() => setEmail(suggestion)}
                        className="font-semibold underline cursor-pointer"
                      >
                        {suggestion}
                      </button>
                      ?
                    </p>
                  )}
                </div>

                <div>
                  <label className="flex items-center justify-between text-xs font-medium text-[var(--ink)] mb-1.5">
                    <span>Mobile (optional, for reward texts)</span>
                    <span className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                      Optional
                    </span>
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+44 7700 900000"
                    className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  />
                </div>

                <label className="flex items-start gap-2.5 pt-1 text-xs text-[var(--ink-muted)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={marketingOptIn}
                    onChange={(e) => setMarketingOptIn(e.target.checked)}
                    className="mt-0.5 accent-[#D9432F]"
                  />
                  <span>
                    Yes, send me offers and news from {shopName}. You can unsubscribe any time.
                  </span>
                </label>

                <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed">
                  Your details are used to run this card. {shopName} looks after them.{" "}
                  <Link href="/privacy" className="underline hover:text-[var(--ink)]">
                    Read the privacy notice.
                  </Link>
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "Creating pass…" : "Get my card"}{" "}
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </form>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-5 text-center"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 border border-[var(--success)] text-[var(--success)] font-mono text-xs bg-[var(--surface)]">
                <Check className="w-4 h-4" strokeWidth={2} />
                {isReturning
                  ? `Welcome back, ${name}. Here's your card.`
                  : "You're in. Add your card to your wallet so it's always to hand."}
              </div>

              <WalletPassPreview
                businessName={shopName}
                rewardTitle={business?.rewardTitle || "One free coffee on the house"}
                designStyle={(business?.designId as CardDesignStyle) || "classic"}
                totalStamps={business?.stampsRequired || 8}
                headerBg={business?.brandColor || "#17181B"}
                accentColor={business?.accentColor || "#D9432F"}
                logoUrl={business?.logoUrl}
                photoUrl={business?.photoUrl}
                initialStamps={1}
                interactive
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-[380px] mx-auto">
                <a
                  href={`/api/wallet/apple?shop=${encodeURIComponent(shopName)}&reward=${encodeURIComponent(
                    business?.rewardTitle || "One free coffee on the house"
                  )}&stamps=1&total=${business?.stampsRequired || 8}&member=${encodeURIComponent(
                    memberCode
                  )}&bg=${encodeURIComponent(
                    business?.brandColor || "#17181B"
                  )}&accent=${encodeURIComponent(business?.accentColor || "#D9432F")}`}
                  className="py-3 px-3 bg-[var(--ink)] hover:bg-[var(--accent)] text-[var(--chalk)] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Smartphone className="w-3.5 h-3.5" strokeWidth={1.5} /> Add to Apple Wallet
                </a>
                <Link
                  href={`/card/${encodeURIComponent(memberCode)}?shop=${encodeURIComponent(
                    shopName
                  )}&name=${encodeURIComponent(name.trim().split(" ")[0] || "Regular")}&reward=${encodeURIComponent(
                    business?.rewardTitle || "One free coffee on the house"
                  )}&total=${business?.stampsRequired || 8}&bg=${encodeURIComponent(
                    business?.brandColor || "#17181B"
                  )}&accent=${encodeURIComponent(business?.accentColor || "#D9432F")}`}
                  className="py-3 px-3 border-2 border-[var(--ink)] bg-[var(--surface)] hover:bg-[var(--ink)] hover:text-[var(--chalk)] text-[var(--ink)] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Smartphone className="w-3.5 h-3.5" strokeWidth={1.5} /> Android / Live Pass
                </Link>
              </div>
              <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                Card ID: <strong className="text-[var(--ink)]">{memberCode}</strong>
              </p>
            </motion.div>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export default function DynamicShopJoinPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--paper)]" />}>
      <DynamicShopJoinContent />
    </Suspense>
  );
}
