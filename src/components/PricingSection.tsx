"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, Stamp } from "lucide-react";
import { COMPARISON_ROWS, PRICING_FAQS, PRICING_PLANS } from "@/lib/pricing";
import { CURRENCIES, CurrencyCode, useCurrency } from "@/lib/currency";

interface PricingSectionProps {
  compact?: boolean;
}

export function PricingSection({ compact = false }: PricingSectionProps) {
  const [annual, setAnnual] = useState(true);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);
  const { currency, config, setCurrency, formatWhole } = useCurrency();

  const handleCheckout = async (planId: "free" | "starter" | "growth" | "pro", founderOffer = false) => {
    if (planId === "free") {
      window.location.href = "/create";
      return;
    }
    setLoadingPlan(founderOffer ? "founder" : planId);
    setCheckoutNotice(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: planId,
          billingCycle: annual ? "annual" : "monthly",
          founderOffer,
          billingCurrency: currency,
        }),
      });
      const data = await res.json();
      if (data.ok && data.checkout_url) {
        window.location.href = data.checkout_url;
        return;
      }
      if (data.demo && data.fallback_url) {
        setCheckoutNotice(
          "Dodo Payments keys are not added in Vercel yet — opening the 1-minute card builder so you can start free right away."
        );
        setTimeout(() => {
          window.location.href = data.fallback_url;
        }, 1400);
        return;
      }
      setCheckoutNotice(data.error || "Could not start Dodo checkout. Please try again.");
    } catch {
      setCheckoutNotice("Network error starting Dodo Payments checkout.");
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="w-full">
      {/* Header + Billing Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
            Honest {currency} pricing ({config.name})
          </p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
            Pricing that doesn&apos;t need a <em className="italic font-normal">meeting.</em>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed">
            No commission. No per-customer fees. No &ldquo;contact sales&rdquo; for a café.
            30-day free trial on paid plans, no card required.
          </p>
        </div>

        <div className="flex flex-col items-start lg:items-end gap-2.5 shrink-0">
          {/* Currency pill switcher right on Pricing */}
          <div className="inline-flex border border-[var(--rule)] bg-[var(--surface)] p-0.5">
            {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setCurrency(code)}
                className={`px-2.5 py-1 font-mono text-[10px] uppercase cursor-pointer transition-colors ${
                  currency === code
                    ? "bg-[var(--ink)] text-[var(--chalk)] font-semibold"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {CURRENCIES[code].shortLabel}
              </button>
            ))}
          </div>

          <div className="inline-flex border-2 border-[var(--ink)] bg-[var(--surface)] p-1">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={`px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                !annual
                  ? "bg-[var(--ink)] text-[var(--chalk)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={`px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                annual
                  ? "bg-[var(--ink)] text-[var(--chalk)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              Annual
            </button>
          </div>
          {annual && (
            <motion.span
              initial={{ scale: 1.25, opacity: 0, rotate: -4 }}
              animate={{ scale: 1, opacity: 1, rotate: -1 }}
              transition={{ type: "spring", stiffness: 420, damping: 20 }}
              className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 border border-[var(--success)] text-[var(--success)] bg-[var(--surface)]"
            >
              Two months on us
            </motion.span>
          )}
        </div>
      </div>

      {/* Founder Offer Callout Banner */}
      <div className="mb-8 p-5 border-2 border-[var(--ink)] bg-[var(--ink)] text-[var(--chalk)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[6px_6px_0px_#D9432F]">
        <div className="flex items-start gap-3">
          <Stamp className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" strokeWidth={1.5} />
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
              Preston Founder Offer · First 25 shops only
            </p>
            <p className="text-sm sm:text-base font-medium mt-0.5">
              Lock in the <strong className="text-white">Growth plan at {formatWhole(19)}/month for 12 months</strong> (normally {formatWhole(29)}/mo) in return for an honest testimonial and counter photo.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => handleCheckout("growth", true)}
          disabled={loadingPlan !== null}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-xs font-mono uppercase tracking-wider shrink-0 transition-colors cursor-pointer disabled:opacity-50"
        >
          {loadingPlan === "founder" ? "Opening Dodo…" : "Claim a spot"}{" "}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {checkoutNotice && (
        <div className="mb-6 p-4 border-2 border-[var(--ink)] bg-[var(--surface)] font-mono text-xs text-[var(--ink)]">
          {checkoutNotice}
        </div>
      )}

      {/* 4 Plan Cards (Multi-Currency) */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-7">
        {PRICING_PLANS.map((plan) => {
          const monthlyGbpEquiv =
            annual && plan.monthly > 0 ? plan.annual / 12 : plan.monthly;
          const displayMonthly =
            plan.monthly === 0 ? `${config.symbol}0` : formatWhole(monthlyGbpEquiv);

          return (
            <div
              key={plan.id}
              className={`p-6 border flex flex-col justify-between bg-[var(--surface)] transition-transform ${
                plan.highlight
                  ? "border-[var(--ink)] border-2 shadow-[8px_8px_0px_#17181B]"
                  : "border-[var(--rule)] hover:border-[var(--ink)]"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 min-h-[28px]">
                  <h3 className="font-display text-2xl font-medium">{plan.name}</h3>
                  {plan.badge && (
                    <span className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 bg-[var(--accent)] text-[var(--chalk)] shrink-0">
                      {plan.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--ink-muted)] mt-2 min-h-[34px]">
                  {plan.tagline}
                </p>

                <div className="mt-5 pb-5 border-b border-[var(--rule)]">
                  <div className="flex items-baseline gap-1">
                    <motion.span
                      key={`${plan.id}-${annual}-${currency}`}
                      initial={{ y: -6, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: 0.2 }}
                      className="font-mono text-4xl font-semibold tabular-nums"
                    >
                      {displayMonthly}
                    </motion.span>
                    <span className="text-xs text-[var(--ink-muted)]">/month</span>
                  </div>
                  {plan.annual > 0 && annual ? (
                    <p className="font-mono text-[11px] text-[var(--success)] mt-1">
                      Billed {formatWhole(plan.annual)}/year
                    </p>
                  ) : plan.monthly === 0 ? (
                    <p className="font-mono text-[11px] text-[var(--ink-muted)] mt-1">
                      {config.symbol}0 forever · No card
                    </p>
                  ) : (
                    <p className="font-mono text-[11px] text-[var(--ink-muted)] mt-1">
                      Or {formatWhole(plan.annual)}/yr (2 months free)
                    </p>
                  )}
                </div>

                {plan.founderNote && (
                  <p className="mt-4 px-2.5 py-2 bg-[var(--paper)] border border-[var(--accent)] text-[11px] font-medium text-[var(--accent)]">
                    First 25 shops: {formatWhole(19)}/month locked for 12 months.
                  </p>
                )}

                <ul className="mt-5 space-y-2.5 text-xs text-[var(--ink)]">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check
                        className="w-3.5 h-3.5 text-[var(--success)] shrink-0 mt-0.5"
                        strokeWidth={2}
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 space-y-2">
                <button
                  type="button"
                  disabled={loadingPlan !== null}
                  onClick={() => handleCheckout(plan.id)}
                  className={`w-full inline-flex items-center justify-center py-2.5 text-sm font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                    plan.highlight
                      ? "bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)]"
                      : "border border-[var(--ink)] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--chalk)]"
                  }`}
                >
                  {loadingPlan === plan.id ? "Opening Dodo Checkout…" : plan.cta}
                </button>
                {plan.footerNote && (
                  <p className="text-center font-mono text-[10px] text-[var(--ink-muted)]">
                    {plan.footerNote}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add-ons & Trust Strip */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 border border-[var(--ink)] bg-[var(--surface)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule)] text-xs font-medium mb-6">
        {[
          `${config.symbol}0 setup fee`,
          "0% commission on customer sales",
          "Cancel any time · export every row",
          `${config.symbol}0 per-customer fees, ever`,
        ].map((item) => (
          <div key={item} className="p-4 text-center text-[var(--ink)]">
            {item}
          </div>
        ))}
      </div>

      <p className="font-mono text-xs text-[var(--ink-muted)]">
        Extra locations: {formatWhole(9)}/month on Starter &amp; Growth, {formatWhole(7)}/month on Pro. Extra messages: cost + 20%, shown clearly before you send.
      </p>

      {compact ? (
        <div className="mt-8">
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink)] hover:text-[var(--accent)] underline underline-offset-4"
          >
            See full 16-row feature comparison &amp; pricing FAQ <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <>
          {/* Full Comparison Table */}
          <div className="mt-14 bg-[var(--surface)] border-2 border-[var(--ink)] overflow-x-auto shadow-[8px_8px_0px_#DDD6C8]">
            <table className="w-full text-left text-sm min-w-[700px]">
              <thead className="border-b-2 border-[var(--ink)] font-mono text-xs uppercase tracking-wider bg-[var(--paper)]">
                <tr>
                  <th className="px-5 py-4">Feature</th>
                  <th className="px-5 py-4">Free ({config.symbol}0)</th>
                  <th className="px-5 py-4">Starter ({formatWhole(15)})</th>
                  <th className="px-5 py-4 text-[var(--accent)]">Growth ({formatWhole(29)})</th>
                  <th className="px-5 py-4">Pro ({formatWhole(59)})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--rule)]">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.label} className="hover:bg-[var(--paper)]/70">
                    <td className="px-5 py-4">
                      <p className="font-medium text-[var(--ink)]">{row.label}</p>
                      <p className="text-xs text-[var(--ink-muted)] mt-0.5">{row.note}</p>
                    </td>
                    {row.values.map((val, i) => (
                      <td
                        key={i}
                        className={`px-5 py-4 font-mono text-xs whitespace-nowrap ${
                          val === "✓"
                            ? "text-[var(--success)] font-bold text-base"
                            : "text-[var(--ink-muted)]"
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

          {/* Pricing FAQ */}
          <div className="mt-16 max-w-3xl">
            <h3 className="font-display text-3xl font-medium mb-6">
              Pricing questions, answered plainly
            </h3>
            <div className="divide-y divide-[var(--rule)] border-t border-b border-[var(--ink)]">
              {PRICING_FAQS.map((item) => (
                <div key={item.q} className="py-5">
                  <h4 className="font-medium text-[var(--ink)]">{item.q}</h4>
                  <p className="mt-1.5 text-sm text-[var(--ink-muted)] leading-relaxed">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
