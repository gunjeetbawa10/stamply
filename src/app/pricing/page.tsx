"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PricingSection } from "@/components/PricingSection";

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-16 sm:py-20">
        <PricingSection />

        {/* Bottom CTA */}
        <div className="mt-20 p-8 sm:p-12 border-2 border-[var(--ink)] bg-[var(--surface)] flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[8px_8px_0px_#17181B]">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--accent)]">
              15 minutes from sign-up to first stamp
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium mt-1">
              Stamp your first card today.
            </h2>
            <p className="text-sm text-[var(--ink-muted)] mt-2">
              In Preston? We&apos;ll bring the printed counter stand and set it up in person.
            </p>
          </div>
          <Link
            href="/register"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium shrink-0 transition-colors"
          >
            Start 14-day free trial <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
