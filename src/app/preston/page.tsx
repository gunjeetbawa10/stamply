"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { ImageSlot } from "@/components/ImageSlot";

export default function PrestonPage() {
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

      <main className="max-w-6xl mx-auto px-6 py-20 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
            <MapPin className="w-3.5 h-3.5" strokeWidth={1.5} /> Preston pilot · PR1
          </p>
          <h1 className="font-display text-5xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
            Started right here on <em className="italic font-normal">Fishergate.</em>
          </h1>
          <p className="text-lg text-[var(--ink-muted)] leading-relaxed">
            Stamply isn&apos;t built in a San Francisco boardroom. It started because we were
            tired of losing paper coffee cards from our favourite independent shops in Preston.
          </p>
          <p className="text-base text-[var(--ink-muted)] leading-relaxed">
            We are onboarding our first cohort of local cafés, barbers, and bakeries by hand —
            printing the counter QR stands ourselves and making sure staff actually like using it
            at 8:30 AM.
          </p>
          <div className="pt-2">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium"
            >
              Join the Preston pilot <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6">
          <ImageSlot
            label="Preston High Street / Fishergate Pilot Shops"
            caption="Replace with real photography from local Preston pilot shops."
            aspect="4/3"
          />
        </div>
      </main>
    </div>
  );
}
