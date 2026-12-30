import { RotateCcw } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const policies = [
  {
    title: "1. 30-day trial: literally £0",
    body: "Start Starter, Growth, or Pro with zero card on file. We remind you on days 20, 25, and 29. If Stamply isn't pulling regulars back through your door, don't enter a card and you owe us nothing.",
  },
  {
    title: "2. Cancel in two clicks. No phone maze.",
    body: "We don't force you to call a retention rep during your lunch rush. Cancel straight from your dashboard billing page. Your plan runs until the end of the paid period and stops dead. Your data leaves with you, every row, in a file you can open.",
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
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-16">
        <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
          <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} /> Cancellation &amp; Refund Policy
        </p>
        <h1 className="font-display text-5xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
          No trapdoors. Leave <em className="italic font-normal">anytime.</em>
        </h1>
        <p className="mt-4 font-mono text-xs text-[var(--ink-muted)]">
          Plain English policy · Last updated December 2026
        </p>

        <div className="mt-8 p-6 bg-[var(--surface)] border-2 border-[var(--ink)] shadow-[6px_6px_0px_#DDD6C8]">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--success)] font-semibold">
            Plain-English Summary
          </p>
          <p className="mt-2 text-sm text-[var(--ink)] leading-relaxed">
            30-day free trial with no card required. Two-click cancellation inside your
            dashboard. Pro-rata refund on annual plans within 30 days. Export your entire
            member list before you go.
          </p>
        </div>

        <div className="mt-10 divide-y divide-[var(--rule)] border-t border-b border-[var(--ink)]">
          {policies.map((p) => (
            <section key={p.title} className="py-7">
              <h2 className="font-display text-2xl font-medium">{p.title}</h2>
              <p className="mt-2.5 text-base text-[var(--ink-muted)] leading-relaxed">{p.body}</p>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
