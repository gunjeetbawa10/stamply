"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import {
  CardTypesDeck,
  GeopushPhoneGraphic,
  UpliftChartGraphic,
} from "@/components/BespokeGraphics";

const featureGroups = [
  {
    title: "Wallet passes & card mechanics",
    plan: "Free to Pro",
    body: "Stamp cards, points cards, and welcome coupons ready on day one. Prepaid packs, gift cards, VIP tiers, and recurring memberships included on Pro with 0% commission via your own Stripe account.",
  },
  {
    title: "30-second QR join & typo protection",
    plan: "All plans",
    body: "Customers scan once, type their first name and email (phone optional), get automatic typo suggestions (gmial.com → gmail.com), and add directly to Apple Wallet or Google Wallet.",
  },
  {
    title: "Staff anti-fraud & rotating scan codes",
    plan: "All plans",
    body: "Rotating 60-second QR codes on the staff device, configurable one-stamp-per-window cooldown, offline scan queue with idempotency keys, and full per-staff shift logs.",
  },
  {
    title: "Lapsed alerts, win-back & Geopush",
    plan: "Growth & Pro",
    body: "Automatically spot regulars missing 21+ days, trigger opt-in win-back pings, run birthday/quiet-afternoon double-stamp rules, and surface lock-screen passes near your shop.",
  },
  {
    title: "Measured uplift & Preston shared card",
    plan: "Growth & Pro",
    body: "Hold back a random 10% control group on campaigns to prove true incremental return rate. Join the shared Preston high-street network so regulars earn across independent neighbours.",
  },
  {
    title: "Accountant liability CSV & UK GDPR",
    plan: "Pro / All plans",
    body: "Export monthly outstanding points and prepaid balances for your accountant. Full consent logs, one-click member CSV/JSON export, and 30-day permanent purge on deletion.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-7xl mx-auto px-6 pt-16 pb-16 sm:pt-20">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
            Platform Features
          </p>
          <h1 className="font-display text-5xl sm:text-7xl font-medium tracking-[-0.03em] leading-[1.02] max-w-4xl">
            Everything a regular needs. Nothing a regular{" "}
            <em className="italic font-normal">doesn&apos;t.</em>
          </h1>
          <p className="mt-5 text-lg text-[var(--ink-muted)] max-w-[56ch] leading-relaxed">
            Built to match every table-stakes wallet feature — plus measured uplift, staff
            anti-fraud, accountant reporting, and a shared neighbourhood network competitors
            can&apos;t clone overnight.
          </p>
        </section>

        {/* Interactive Card Types */}
        <section className="border-t border-b border-[var(--rule)] bg-[var(--surface)]">
          <div className="max-w-7xl mx-auto px-6 py-20">
            <h2 className="font-display text-3xl sm:text-4xl font-medium mb-10">
              Interactive card formats
            </h2>
            <CardTypesDeck />
          </div>
        </section>

        {/* Geopush & Uplift Visuals */}
        <section className="border-b border-[var(--rule)] bg-[var(--paper)]">
          <div className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <GeopushPhoneGraphic />
            </div>
            <div className="lg:col-span-7">
              <UpliftChartGraphic />
            </div>
          </div>
        </section>

        {/* Editorial Breakdown */}
        <section className="max-w-7xl mx-auto px-6 py-20">
          <div className="divide-y divide-[var(--rule)] border-t border-b border-[var(--ink)]">
            {featureGroups.map((g) => (
              <div key={g.title} className="py-8 grid md:grid-cols-12 gap-4 items-start">
                <div className="md:col-span-4">
                  <h2 className="font-display text-2xl font-medium">{g.title}</h2>
                  <p className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-[var(--success)] mt-1.5">
                    <Check className="w-3.5 h-3.5" strokeWidth={2} /> {g.plan}
                  </p>
                </div>
                <p className="md:col-span-6 text-base text-[var(--ink-muted)] leading-relaxed">
                  {g.body}
                </p>
                <div className="md:col-span-2 md:text-right">
                  <Link
                    href="/pricing"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink)] hover:text-[var(--accent)] underline underline-offset-4"
                  >
                    See plan <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
