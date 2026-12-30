import { Gavel } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const terms = [
  {
    title: "1. Use it honestly or lose it",
    body: "Stamply is for legitimate local businesses running fair loyalty programs. Attempting to scrape passes, spam members, spoof stamps, or bypass invite codes gets your account terminated immediately without refund.",
  },
  {
    title: "2. You own your rewards & obligations",
    body: "If you promise a free coffee after 8 stamps, honour it. Stamply provides the digital pass, scanner, and analytics — we do not guarantee footfall or replace good coffee.",
  },
  {
    title: "3. Invite-only pilot terms",
    body: "During the pilot phase, registration requires a valid Super Admin invite code. We may adjust features rapidly as we ship improvements based on real shop feedback.",
  },
  {
    title: "4. Zero spamming allowed",
    body: "Wallet updates and win-back pings are strictly for opted-in members. Abuse Apple Wallet or Google Wallet notification limits and we will suspend outbound notifications to protect platform deliverability.",
  },
  {
    title: "5. Liability cap & governing law",
    body: "Our total liability is capped at the amount you paid Stamply in the preceding 3 months. Simple, fair, and governed under the laws of England and Wales.",
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-16">
        <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
          <Gavel className="w-3.5 h-3.5" strokeWidth={1.5} /> Terms &amp; Conditions
        </p>
        <h1 className="font-display text-5xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
          Play fair. Honour your <em className="italic font-normal">rewards.</em>
        </h1>
        <p className="mt-4 font-mono text-xs text-[var(--ink-muted)]">
          Governing law: England &amp; Wales · Effective December 2026
        </p>

        <div className="mt-8 p-6 bg-[var(--surface)] border-2 border-[var(--ink)] shadow-[6px_6px_0px_#DDD6C8]">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--success)] font-semibold">
            Plain-English Summary
          </p>
          <p className="mt-2 text-sm text-[var(--ink)] leading-relaxed">
            Run an honest loyalty scheme, honour the rewards you set, and never spam members.
            In return, we provide reliable Wallet passes, zero hidden commissions, and full
            data ownership.
          </p>
        </div>

        <div className="mt-10 divide-y divide-[var(--rule)] border-t border-b border-[var(--ink)]">
          {terms.map((t) => (
            <section key={t.title} className="py-7">
              <h2 className="font-display text-2xl font-medium">{t.title}</h2>
              <p className="mt-2.5 text-base text-[var(--ink-muted)] leading-relaxed">{t.body}</p>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
