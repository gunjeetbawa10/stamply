"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { RoiCalculator } from "@/components/RoiCalculator";
import { PrintReceipt } from "@/components/MotionPrimitives";

export default function RoiPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-16 sm:py-20 space-y-16">
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
            ROI calculator
          </p>
          <h1 className="font-display text-5xl sm:text-7xl font-medium tracking-[-0.03em] leading-[1.02]">
            Do the <em className="italic font-normal">maths</em> yourself.
          </h1>
          <p className="mt-4 text-lg text-[var(--ink-muted)] leading-relaxed">
            No invented 400% claims. Move the sliders to match your own weekly till count and
            average spend to estimate net extra takings in pounds (£) after reward ingredient
            cost.
          </p>
        </div>

        <RoiCalculator />

        <div className="grid lg:grid-cols-12 gap-12 items-center pt-6 border-t border-[var(--rule)]">
          <div className="lg:col-span-6 space-y-4">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--success)]">
              Measured, not guessed
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium">
              Once you&apos;re live, we prove it every Monday.
            </h2>
            <p className="text-base text-[var(--ink-muted)] leading-relaxed">
              Every shop gets a weekly summary showing scans, returning lapsed regulars,
              measured campaign uplift against a 10% holdout group, and estimated net pounds.
            </p>
            <div className="pt-2">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium"
              >
                Start 14-day free trial <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <PrintReceipt />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
