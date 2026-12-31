import Link from "next/link";
import { RotateCcw, ShieldAlert } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const policies = [
  {
    num: "01",
    title: "14-Day Free Trial: Literally £0 & Zero Card Upfront",
    body: "Every paid tier (Starter, Growth, and Pro) starts with a full 14-day free trial with NO credit or debit card required at sign-up. We send clear email reminders on days 10, 12, and 13. If Stamply hasn't proven its value at your counter by day 14, simply do not add a payment card — you will never be charged a single penny.",
  },
  {
    num: "02",
    title: "Two-Click Self-Serve Cancellation — Zero Retention Games",
    body: "We despise companies that let you subscribe in one click and force you to phone a call centre in another timezone to cancel. You can cancel your subscription in two clicks inside your Owner Dashboard at any hour of the day. Cancellation takes effect at the end of your current paid billing period, with zero cancellation penalties and zero surprise renewals.",
  },
  {
    num: "03",
    title: "Monthly Plans: Strictly Non-Refundable Once Renewed",
    body: "Because we give you a full 14-day free trial without a card upfront (plus a £0 Free tier forever), monthly subscription payments are strictly non-refundable once a billing cycle has commenced. If you no longer want next month's charge, cancel before your renewal date — your access stays active until the final day you paid for.",
  },
  {
    num: "04",
    title: "Annual Plans: 30-Day Pro-Rata Refund Guarantee",
    body: "Annual plans include two months free upfront. If you switch to an annual plan and change your mind within 30 calendar days of the annual charge, email billing@stamply.co.uk and we will refund the unused months on a fair pro-rata basis (deducting only one month at the standard monthly rate). After 30 days, annual commitments are non-refundable for the remainder of the 12-month term.",
  },
  {
    num: "05",
    title: "Prepaid Message Add-Ons & Founder Discounts",
    body: "Usage-based message top-ups (sold transparently at cost + 20% only after you confirm the exact price) are consumed immediately upon dispatch and are non-refundable once sent. If you cancel a Founder Offer rate (£19/month locked for 12 months), re-subscribing later will revert to standard public pricing.",
  },
  {
    num: "06",
    title: "Our 3-Business-Day Billing Error Guarantee",
    body: "If we ever make a mistake — such as a duplicate charge, incorrect tier billing, or charging you after a confirmed cancellation — email billing@stamply.co.uk with your invoice number. We will verify and issue a 100% refund within three (3) UK business days. No excuses.",
  },
  {
    num: "07",
    title: "Zero-Tolerance Fraudulent Chargeback Policy",
    body: "Please email billing@stamply.co.uk first — we resolve genuine billing issues fast. Filing an abusive or fraudulent bank chargeback for an authorised subscription you actively used results in immediate account suspension, pass deactivation, and formal submission of timestamped login, scan, and consent logs to your card issuer.",
  },
  {
    num: "08",
    title: "Clean Data Exit When You Leave",
    body: "Leaving? Fair enough. Before your paid period ends, export your entire customer database (names, emails, stamp counts, visit history, and consent timestamps) as CSV or JSON in one click. Once closed, your Wallet passes deactivate and we permanently purge customer personal data within 30 days.",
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
          No trapdoors. No <em className="italic font-normal">excuses.</em>
        </h1>
        <p className="mt-4 font-mono text-xs text-[var(--ink-muted)]">
          Effective: 30 December 2026 · Billing Desk: billing@stamply.co.uk
        </p>

        <div className="mt-8 p-6 bg-[var(--ink)] text-[var(--chalk)] border-2 border-[var(--ink)] shadow-[8px_8px_0px_#D9432F]">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--accent)] font-semibold">
            <ShieldAlert className="w-4 h-4" /> Straight-Talk Rules
          </p>
          <ul className="mt-3 space-y-2 text-sm text-zinc-200 leading-relaxed">
            <li>• 14-day free trial with NO card required — test thoroughly before paying £1.</li>
            <li>• Cancel anytime in 2 clicks from your dashboard. Export every row of your data.</li>
            <li>• Monthly renewals are non-refundable; Annual plans have a 30-day pro-rata refund window.</li>
            <li>• Genuine billing error on our side? 100% refunded within 3 business days.</li>
          </ul>
        </div>

        <div className="mt-12 divide-y divide-[var(--rule)] border-t-2 border-b-2 border-[var(--ink)]">
          {policies.map((p) => (
            <section key={p.num} className="py-7">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs font-bold text-[var(--accent)]">{p.num}</span>
                <h2 className="font-display text-2xl font-medium">{p.title}</h2>
              </div>
              <p className="mt-3 text-base text-[var(--ink-muted)] leading-relaxed">{p.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-4 font-mono text-xs text-[var(--ink-muted)]">
          <Link href="/pricing" className="underline hover:text-[var(--ink)]">View Pricing</Link>
          <Link href="/terms" className="underline hover:text-[var(--ink)]">Terms &amp; Conditions</Link>
          <Link href="/privacy" className="underline hover:text-[var(--ink)]">Privacy Policy</Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
