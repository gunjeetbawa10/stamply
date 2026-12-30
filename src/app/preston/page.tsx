"use client";

import Link from "next/link";
import { ArrowRight, Check, MapPin } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ImageSlot } from "@/components/ImageSlot";

export default function PrestonPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-16 sm:py-20 space-y-20">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
              <MapPin className="w-3.5 h-3.5" strokeWidth={1.5} /> Preston pilot · PR1
            </p>
            <h1 className="font-display text-5xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
              A card for the Preston <em className="italic font-normal">high street.</em>
            </h1>
            <p className="text-lg text-[var(--ink-muted)] leading-relaxed">
              We&apos;re a small team based right here in Preston. We think independent shops are
              the best thing about this city, and we&apos;d like to help them keep their
              regulars without paying Silicon Valley prices.
            </p>
            <p className="text-base text-[var(--ink-muted)] leading-relaxed">
              For our first 25 Preston pilot shops, we bring the printed A5 counter stand, set
              up your staff scanner in 15 minutes, bring biscuits, and drop back in a week later
              to make sure your team loves it.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium"
              >
                Claim a Founder Spot (£19/mo) <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 px-6 py-3.5 border-2 border-[var(--ink)] text-sm font-medium hover:bg-[var(--ink)] hover:text-[var(--chalk)] transition-colors"
              >
                See all plans
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <ImageSlot
              label="Preston High Street / Fishergate Pilot Shops"
              caption="[PLACEHOLDER] Replace with real photography from our first Preston pilot shops."
              aspect="4/3"
            />
          </div>
        </div>

        {/* Shared Neighbourhood Card Moat */}
        <div className="bg-[var(--surface)] border-2 border-[var(--ink)] p-8 sm:p-12 shadow-[8px_8px_0px_#17181B] grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--success)]">
              The Preston Shared Card
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium">
              Earn at your café. Spend at the barber down the road.
            </h2>
            <p className="text-base text-[var(--ink-muted)] leading-relaxed">
              We&apos;re building an optional shared neighbourhood pass across Preston&apos;s
              independent shops. Every new shop that joins makes the card more valuable for
              every regular in PR1 — something big national chains can&apos;t copy.
            </p>
          </div>
          <div className="lg:col-span-5 space-y-3 text-sm border-t lg:border-t-0 lg:border-l border-[var(--rule)] pt-6 lg:pt-0 lg:pl-8">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              Included in the Preston Founder Kit
            </p>
            {[
              "Growth plan locked at £19/mo for 12 months (first 25 shops)",
              "Printed A5 acrylic counter stand + laminated staff guide",
              "15-minute in-person setup visit (with biscuits)",
              "Founding seat on the Preston Shared Card network",
            ].map((item) => (
              <p key={item} className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" strokeWidth={2} />
                <span>{item}</span>
              </p>
            ))}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
