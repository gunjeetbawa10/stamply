import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";

const policies = [
  {
    title: "1. 30-day trial: literally £0",
    body: "Start with zero card on file. If you decide Stamply isn't pulling regulars back through your door during the trial, don't enter a card and you owe us nothing.",
  },
  {
    title: "2. Cancel in two clicks. No phone maze.",
    body: "We don't force you to call a retention rep during your lunch rush. Cancel straight from your dashboard billing page. Your plan runs until the end of the paid period and stops dead.",
  },
  {
    title: "3. Refund policy (straight talk)",
    body: "Monthly plans are non-refundable once the billing cycle starts — you get a full 30-day free trial specifically to test it first. Annual plans can be refunded on a pro-rata basis within the first 30 days of payment.",
  },
  {
    title: "4. Billing mistakes get fixed fast",
    body: "If we ever double-charge you or mess up an invoice, email billing@stamply.co.uk and we will refund the erroneous charge within 3 business days. No excuses.",
  },
];

export default function RefundsPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <header className="sticky top-0 z-40 bg-[var(--paper)]/95 backdrop-blur-sm border-b border-[var(--rule)]">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-display text-2xl font-semibold">Stamply</Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink)]">
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Back home
          </Link>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-6 py-16">
        <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
          <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} /> Cancellation &amp; Refund Policy
        </p>
        <h1 className="font-display text-5xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
          No trapdoors. Leave <em className="italic font-normal">anytime.</em>
        </h1>
        <p className="mt-4 font-mono text-xs text-[var(--ink-muted)]">Plain English policy · Last updated December 2026</p>

        <div className="mt-12 divide-y divide-[var(--rule)] border-t border-b border-[var(--ink)]">
          {policies.map((p) => (
            <section key={p.title} className="py-7">
              <h2 className="font-display text-2xl font-medium">{p.title}</h2>
              <p className="mt-2.5 text-base text-[var(--ink-muted)] leading-relaxed">{p.body}</p>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
