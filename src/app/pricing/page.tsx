"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Check } from "lucide-react";

const plans = [
  {
    name: "Single Shop",
    monthly: 29,
    annual: 24,
    desc: "Less than two flat whites a week. Actually pays you back.",
    features: [
      "Apple Wallet & Google Wallet passes",
      "Unlimited members & unlimited stamps",
      "2-second browser staff scanner",
      "Weekly ROI report in pounds (£)",
    ],
  },
  {
    name: "Growing Shop",
    monthly: 49,
    annual: 39,
    desc: "For busy counters that want lapsed regulars nudged back.",
    highlight: true,
    features: [
      "Everything in Single Shop",
      "Lapsed-regular alerts (21 days)",
      "Geofenced lock-screen reminders",
      "CSV / JSON data export (UK GDPR)",
    ],
  },
  {
    name: "Multi-Site",
    monthly: 89,
    annual: 72,
    desc: "Up to five shops sharing one balance. Very grown up.",
    features: [
      "Everything in Growing Shop",
      "Up to 5 locations included",
      "Staff PIN roles & audit log",
      "Priority UK support",
    ],
  },
];

const compareRows = [
  ["Apple & Google Wallet passes", "Yes", "Yes", "Yes"],
  ["Per-customer fees", "£0", "£0", "£0"],
  ["Lapsed-regular detection", "—", "Yes (21d)", "Yes (21d)"],
  ["Locations included", "1", "1", "Up to 5"],
  ["Staff PIN audit log", "Basic", "Basic", "Full"],
];

export default function PricingPage() {
  const [annual, setAnnual] = useState(true);

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <header className="sticky top-0 z-40 bg-[var(--paper)]/95 backdrop-blur-sm border-b border-[var(--rule)]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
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

      <main className="max-w-6xl mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
              Honest GBP pricing
            </p>
            <h1 className="font-display text-5xl sm:text-7xl font-medium tracking-[-0.03em] leading-[1.02]">
              Flat fee. No <em className="italic font-normal">cheeky</em> fees.
            </h1>
            <p className="mt-4 text-lg text-[var(--ink-muted)]">
              30-day free trial. No card required. No per-customer or per-message charges.
            </p>
          </div>

          <div className="inline-flex border border-[var(--ink)] bg-[var(--surface)] p-1 self-start">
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
              Annual (save 18%)
            </button>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`p-8 border flex flex-col justify-between bg-[var(--surface)] ${
                plan.highlight
                  ? "border-[var(--ink)] border-2 shadow-[8px_8px_0px_#17181B]"
                  : "border-[var(--rule)]"
              }`}
            >
              <div>
                <h2 className="font-display text-2xl font-medium">{plan.name}</h2>
                <p className="text-sm text-[var(--ink-muted)] mt-2">{plan.desc}</p>
                <div className="mt-6 pb-6 border-b border-[var(--rule)] flex items-baseline gap-1">
                  <span className="font-mono text-5xl font-semibold tabular-nums">
                    £{annual ? plan.annual : plan.monthly}
                  </span>
                  <span className="text-sm text-[var(--ink-muted)]">/month</span>
                </div>
                <ul className="mt-6 space-y-3 text-sm">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" strokeWidth={2} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/register"
                className={`mt-8 w-full inline-flex items-center justify-center py-3 text-sm font-medium ${
                  plan.highlight
                    ? "bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)]"
                    : "border border-[var(--ink)] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--chalk)]"
                }`}
              >
                Start 30-day free trial
              </Link>
            </div>
          ))}
        </div>

        <div className="bg-[var(--surface)] border border-[var(--ink)] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--ink)] font-mono text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Feature</th>
                <th className="px-6 py-4">Single Shop</th>
                <th className="px-6 py-4">Growing Shop</th>
                <th className="px-6 py-4">Multi-Site</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--rule)]">
              {compareRows.map((row) => (
                <tr key={row[0]}>
                  <td className="px-6 py-4 font-medium">{row[0]}</td>
                  <td className="px-6 py-4 font-mono text-xs">{row[1]}</td>
                  <td className="px-6 py-4 font-mono text-xs">{row[2]}</td>
                  <td className="px-6 py-4 font-mono text-xs">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
