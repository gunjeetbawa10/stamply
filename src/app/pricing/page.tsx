"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Check } from "lucide-react";
import { COMPARISON_ROWS, PRICING_PLANS } from "@/lib/pricing";

const pricingFaqs = [
  {
    q: "Why is there a free plan?",
    a: "Because one stamp card on one counter shouldn't cost money to try. It also helps us build a shared network in Preston, which is worth more to everyone the more shops join.",
  },
  {
    q: "Do I need a card to start the trial?",
    a: "No. Pick a plan, use it for 30 days, then decide. We'll remind you on day 20, 25, and 29 so there are no surprises.",
  },
  {
    q: "What counts as a message?",
    a: "Each message sent to one customer. A message to 100 regulars counts as 100. You'll see your usage on the dashboard.",
  },
  {
    q: "What happens to my customers if I cancel?",
    a: "Their cards stop working in the wallet. Export your customer list first. We'll show you how.",
  },
  {
    q: "Is the founder offer really limited?",
    a: "Yes. First 25 shops in Preston get Growth at £19/month locked for 12 months. After that, it's the normal price.",
  },
];

export default function PricingPage() {
  const [annual, setAnnual] = useState(true);

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <header className="sticky top-0 z-40 bg-[var(--paper)]/95 backdrop-blur-sm border-b border-[var(--rule)]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-display text-2xl font-semibold">
            Stamply
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Back home
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-16 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12"
        >
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
              Pricing
            </p>
            <h1 className="font-display text-4xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
              Pricing that doesn&apos;t need a <em className="italic font-normal">meeting.</em>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed">
              No commission. No per-customer fees. No &ldquo;contact sales&rdquo; for a café.
              Free for 30 days on paid plans, no card needed.
            </p>
          </div>

          <div className="inline-flex border border-[var(--ink)] bg-[var(--surface)] p-1 self-start shrink-0">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={`px-4 py-2 text-xs font-medium cursor-pointer ${
                !annual ? "bg-[var(--ink)] text-[var(--chalk)]" : "text-[var(--ink-muted)]"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={`px-4 py-2 text-xs font-medium cursor-pointer ${
                annual ? "bg-[var(--ink)] text-[var(--chalk)]" : "text-[var(--ink-muted)]"
              }`}
            >
              Annual (two months on us)
            </button>
          </div>
        </motion.div>

        {/* 4 Plan Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {PRICING_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`p-6 border flex flex-col justify-between bg-[var(--surface)] ${
                plan.highlight
                  ? "border-[var(--ink)] border-2 shadow-[6px_6px_0px_#17181B]"
                  : "border-[var(--rule)]"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 min-h-[28px]">
                  <h2 className="font-display text-2xl font-medium">{plan.name}</h2>
                  {plan.badge && (
                    <span className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 bg-[var(--accent)] text-[var(--chalk)] shrink-0">
                      {plan.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--ink-muted)] mt-2 min-h-[36px]">
                  {plan.tagline}
                </p>

                <div className="mt-5 pb-5 border-b border-[var(--rule)]">
                  <div className="flex items-baseline gap-1">
                    <span className="font-mono text-4xl font-semibold tabular-nums">
                      £{annual && plan.monthly > 0 ? Math.round(plan.annual / 12) : plan.monthly}
                    </span>
                    <span className="text-xs text-[var(--ink-muted)]">/month</span>
                  </div>
                  {plan.annual > 0 && annual && (
                    <p className="font-mono text-[11px] text-[var(--success)] mt-1">
                      Billed £{plan.annual}/year
                    </p>
                  )}
                  {plan.monthly === 0 && (
                    <p className="font-mono text-[11px] text-[var(--ink-muted)] mt-1">
                      Free forever
                    </p>
                  )}
                </div>

                {plan.founderNote && (
                  <p className="mt-4 px-2.5 py-2 bg-[var(--paper)] border border-[var(--accent)] text-[11px] font-medium text-[var(--accent)]">
                    {plan.founderNote}
                  </p>
                )}

                <ul className="mt-5 space-y-2.5 text-xs text-[var(--ink)]">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--success)] shrink-0 mt-0.5" strokeWidth={2} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 space-y-2">
                <Link
                  href="/register"
                  className={`w-full inline-flex items-center justify-center py-2.5 text-sm font-medium transition-colors ${
                    plan.highlight
                      ? "bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)]"
                      : "border border-[var(--ink)] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--chalk)]"
                  }`}
                >
                  {plan.cta}
                </Link>
                {plan.footerNote && (
                  <p className="text-center font-mono text-[10px] text-[var(--ink-muted)]">
                    {plan.footerNote}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        <p className="font-mono text-xs text-[var(--ink-muted)] mb-14">
          Extra locations: £9/month on Starter and Growth, £7/month on Pro. Extra messages: cost plus 20%, shown before you send.
        </p>

        {/* Comparison Table */}
        <div className="bg-[var(--surface)] border-2 border-[var(--ink)] overflow-x-auto mb-10">
          <table className="w-full text-left text-sm min-w-[640px]">
            <thead className="border-b border-[var(--ink)] font-mono text-xs uppercase tracking-wider bg-[var(--paper)]">
              <tr>
                <th className="px-5 py-4">Feature</th>
                <th className="px-5 py-4">Free</th>
                <th className="px-5 py-4">Starter</th>
                <th className="px-5 py-4 text-[var(--accent)]">Growth</th>
                <th className="px-5 py-4">Pro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--rule)]">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.label} className="hover:bg-[var(--paper)]/60">
                  <td className="px-5 py-3.5 font-medium">{row.label}</td>
                  {row.values.map((val, i) => (
                    <td
                      key={i}
                      className={`px-5 py-3.5 font-mono text-xs ${
                        val === "✓" ? "text-[var(--success)] font-bold" : "text-[var(--ink-muted)]"
                      }`}
                    >
                      {val}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Trust Strip */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 border border-[var(--rule)] bg-[var(--surface)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule)] mb-16 text-xs font-medium">
          {[
            "No setup fee.",
            "No commission on your sales.",
            "Cancel any time. Your data comes with you.",
            "No per-customer fees. Ever.",
          ].map((item) => (
            <div key={item} className="p-4 text-center text-[var(--ink)]">
              {item}
            </div>
          ))}
        </div>

        {/* Pricing FAQ */}
        <div className="max-w-3xl">
          <h2 className="font-display text-3xl font-medium mb-6">Pricing questions</h2>
          <div className="divide-y divide-[var(--rule)] border-t border-b border-[var(--ink)]">
            {pricingFaqs.map((item) => (
              <div key={item.q} className="py-5">
                <h3 className="font-medium text-[var(--ink)]">{item.q}</h3>
                <p className="mt-1.5 text-sm text-[var(--ink-muted)] leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
