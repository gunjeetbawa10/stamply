import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const sections = [
  {
    title: "1. We don't sell your data. Period.",
    body: "We make money from flat monthly subscriptions, not by auctioning your customers' email addresses to ad brokers. If you leave Stamply, you export your list and we wipe it within 30 days. No hostage games.",
  },
  {
    title: "2. What we actually collect",
    body: "When a customer scans your QR code, we store only what is needed to issue and stamp their Wallet pass: first name, email address, optional phone number, stamp count, visit timestamps, and their separate unticked marketing consent record. No personal data appears on the wallet pass itself.",
  },
  {
    title: "3. Who owns the customer list?",
    body: "The shop owner does — 100%. Stamply acts strictly as a data processor under UK GDPR. We will never email your customers to pitch our other products or competitors.",
  },
  {
    title: "4. Security & Row-Level Isolation",
    body: "Every table is locked by Row-Level Security keyed to business_id. One shop can never peek at another shop's regulars. Staff access is logged and revocable in one click.",
  },
  {
    title: "5. Export, Deletion & DPA",
    body: "Any member can request export or deletion at any time. We purge records permanently within 30 days and maintain a full Data Processing Agreement inside every owner account. Questions? Email privacy@stamply.co.uk.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-16">
        <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
          <ShieldAlert className="w-3.5 h-3.5" strokeWidth={1.5} /> Privacy Policy · UK GDPR
        </p>
        <h1 className="font-display text-5xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
          Your data is <em className="italic font-normal">not</em> our product.
        </h1>
        <p className="mt-4 font-mono text-xs text-[var(--ink-muted)]">
          Last updated: December 2026 · Data Processor under UK GDPR
        </p>

        {/* Plain-English Summary Box */}
        <div className="mt-8 p-6 bg-[var(--surface)] border-2 border-[var(--ink)] shadow-[6px_6px_0px_#DDD6C8]">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--success)] font-semibold">
            Plain-English Summary
          </p>
          <p className="mt-2 text-sm text-[var(--ink)] leading-relaxed">
            Shop owners own 100% of their customer list. We never sell or rent data, never
            put personal info on Wallet pass barcodes, and delete any record permanently within
            30 days of request.
          </p>
        </div>

        <div className="mt-10 divide-y divide-[var(--rule)] border-t border-b border-[var(--ink)]">
          {sections.map((s) => (
            <section key={s.title} className="py-7">
              <h2 className="font-display text-2xl font-medium">{s.title}</h2>
              <p className="mt-2.5 text-base text-[var(--ink-muted)] leading-relaxed">{s.body}</p>
            </section>
          ))}
        </div>

        <p className="mt-8 text-xs font-mono text-[var(--ink-muted)]">
          Also see our{" "}
          <Link href="/cookies" className="underline hover:text-[var(--ink)]">Cookie Policy</Link>{" "}
          and{" "}
          <Link href="/terms" className="underline hover:text-[var(--ink)]">Terms &amp; Conditions</Link>.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
