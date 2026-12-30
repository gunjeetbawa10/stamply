"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Smartphone } from "lucide-react";
import { WalletPassPreview } from "@/components/WalletPassPreview";
import { loadState, saveState } from "@/lib/store";

export default function CustomerJoinPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [joined, setJoined] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    const state = loadState();
    const targetBizId = state.businesses[0]?.id || "biz-amber-roast";
    state.customers.unshift({
      id: `cust-${Date.now()}`,
      businessId: targetBizId,
      name: name.trim(),
      contact: phone.trim() ? `${email.trim()} · ${phone.trim()}` : email.trim(),
      stamps: 1,
      totalVisits: 1,
      rewardsRedeemed: 0,
      walletType: "apple",
      lastVisitDaysAgo: 0,
    });
    if (state.businesses[0]) {
      state.businesses[0].activePasses += 1;
      state.businesses[0].totalStamps += 1;
    }
    saveState(state);
    setJoined(true);
  };

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] px-5 py-10 flex flex-col items-center justify-center">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)] hover:text-[var(--ink)] mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} /> Back to Stamply
        </Link>

        {!joined ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[var(--surface)] border-2 border-[var(--ink)] p-7 sm:p-8"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] mb-2">
              Amber Roast Coffee · Instant Card
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium leading-tight">
              Your loyalty card, minus the soggy cardboard.
            </h1>
            <p className="text-sm text-[var(--ink-muted)] mt-2">
              Enter your details once. Save it straight to Apple Wallet or Google Wallet in under 30 seconds.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[var(--ink)] mb-1.5">
                  Full name <span className="text-[var(--accent)]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--ink)] mb-1.5">
                  Email address <span className="text-[var(--accent)]">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                />
              </div>

              <div>
                <label className="flex items-center justify-between text-xs font-medium text-[var(--ink)] mb-1.5">
                  <span>Phone number</span>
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
                  Optional: Send me the occasional reward nudge when I haven&apos;t visited in a while. No spam, ever.
                </span>
              </label>

              <button
                type="submit"
                className="w-full py-3.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                Create my Wallet Pass <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-5 text-center"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 border border-[var(--success)] text-[var(--success)] font-mono text-xs uppercase tracking-wider bg-[var(--surface)]">
              <Check className="w-4 h-4" strokeWidth={2} />
              Welcome, {name} · 1 bonus stamp added
            </div>

            <WalletPassPreview
              businessName="Amber Roast Coffee"
              rewardTitle="One free coffee on the house"
              totalStamps={8}
              interactive
            />

            <div className="grid grid-cols-2 gap-3 max-w-[360px] mx-auto">
              <button
                type="button"
                className="py-3 bg-[var(--ink)] text-[var(--chalk)] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" strokeWidth={1.5} /> Add to Apple Wallet
              </button>
              <button
                type="button"
                className="py-3 border border-[var(--ink)] bg-[var(--surface)] text-[var(--ink)] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" strokeWidth={1.5} /> Add to Google Wallet
              </button>
            </div>

            <p className="text-xs text-[var(--ink-muted)]">
              Your new member record is now live in the{" "}
              <Link href="/dashboard" className="text-[var(--accent)] underline">
                Owner Dashboard
              </Link>.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
