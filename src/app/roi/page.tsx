"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { RoiCalculator } from "@/components/RoiCalculator";

export default function RoiPage() {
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

      <main className="max-w-6xl mx-auto px-6 py-20 space-y-10">
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
            ROI calculator
          </p>
          <h1 className="font-display text-5xl sm:text-7xl font-medium tracking-[-0.03em] leading-[1.02]">
            Do the <em className="italic font-normal">maths</em> yourself.
          </h1>
          <p className="mt-4 text-lg text-[var(--ink-muted)]">
            No fluff, no invented 400% lifts. Plug in your weekly till count and average
            spend to see what a realistic repeat-visit lift is worth in pounds.
          </p>
        </div>

        <RoiCalculator />

        <div>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium"
          >
            Redeem invite code <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>
      </main>
    </div>
  );
}
