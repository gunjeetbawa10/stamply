import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";

const sections = [
  {
    title: "1. We don't sell your data. Period.",
    body: "We make money from flat monthly subscriptions, not by auctioning your customers' email addresses to shady ad brokers. If you leave Stamply, you export your list and we wipe it within 30 days. No hostage games.",
  },
  {
    title: "2. What we actually collect",
    body: "When a customer scans your QR code, we store only what is needed to issue and stamp their Wallet pass: first/full name, email address, optional phone number, stamp count, visit timestamps, and their separate unticked marketing consent record.",
  },
  {
    title: "3. Who owns the customer list?",
    body: "The shop owner does — 100%. Stamply acts strictly as a data processor under UK GDPR. We will never email your customers to pitch our other products or competitors.",
  },
  {
    title: "4. Security & Zero-Nonsense Access",
    body: "Every table is locked by Row-Level Security keyed to business_id. One shop can never peek at another shop's regulars. Staff access is logged and revocable in one click.",
  },
  {
    title: "5. Deletion & Data Requests",
    body: "Any member can request export or deletion at any time. We purge records permanently within 30 days and keep only minimal legally required audit logs. Questions? Email privacy@stamply.co.uk.",
  },
];

export default function PrivacyPage() {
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
          <ShieldAlert className="w-3.5 h-3.5" strokeWidth={1.5} /> Privacy Policy · Zero BS Edition
        </p>
        <h1 className="font-display text-5xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
          Your data is <em className="italic font-normal">not</em> our product.
        </h1>
        <p className="mt-4 font-mono text-xs text-[var(--ink-muted)]">Last updated: December 2026 · UK GDPR compliant</p>

        <div className="mt-12 divide-y divide-[var(--rule)] border-t border-b border-[var(--ink)]">
          {sections.map((s) => (
            <section key={s.title} className="py-7">
              <h2 className="font-display text-2xl font-medium">{s.title}</h2>
              <p className="mt-2.5 text-base text-[var(--ink-muted)] leading-relaxed">{s.body}</p>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
