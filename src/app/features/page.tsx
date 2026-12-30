import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

const featureGroups = [
  {
    title: "Cards",
    plan: "Free to Pro",
    body: "Stamp cards, points cards, and simple coupons in the MVP. Prepaid packs, gift cards, tier, and membership cards follow in Phase 2.",
  },
  {
    title: "Joining",
    plan: "All plans",
    body: "Customers scan a QR code, enter their first name and email (phone optional), see friendly typo suggestions like gmail.com, and tap Add to Wallet.",
  },
  {
    title: "Scanning & anti-fraud",
    plan: "All plans",
    body: "Rotating 60-second scan codes, configurable one-stamp-per-window, offline queue tolerance, and a full audit log by staff member.",
  },
  {
    title: "Keeping regulars",
    plan: "Growth & Pro",
    body: "Lapsed-customer alerts at 21 days, win-back messages to opted-in members, referral links, birthday rewards, and Geopush (verified on real phones).",
  },
  {
    title: "Proving results",
    plan: "Starter to Pro",
    body: "ROI report in pounds (£) plus measured uplift comparing a 10% holdout group so you know what actually drove return visits.",
  },
  {
    title: "Getting paid & staying legal",
    plan: "Pro / All plans",
    body: "Monthly accountant liability reports (CSV), UK GDPR consent log, full member export, and 30-day permanent deletion on request.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <header className="sticky top-0 z-40 bg-[var(--paper)]/95 backdrop-blur-sm border-b border-[var(--rule)]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-display text-2xl font-semibold">Stamply</Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink)]">
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Back home
          </Link>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-20">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
          Features
        </p>
        <h1 className="font-display text-5xl sm:text-7xl font-medium tracking-[-0.03em] leading-[1.02] max-w-4xl">
          Everything a regular needs. Nothing a regular <em className="italic font-normal">doesn&apos;t.</em>
        </h1>

        <div className="mt-14 divide-y divide-[var(--rule)] border-t border-b border-[var(--ink)]">
          {featureGroups.map((g) => (
            <div key={g.title} className="py-8 grid md:grid-cols-12 gap-4 items-start">
              <div className="md:col-span-4">
                <h2 className="font-display text-2xl font-medium">{g.title}</h2>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--success)] mt-1">
                  {g.plan}
                </p>
              </div>
              <p className="md:col-span-6 text-base text-[var(--ink-muted)] leading-relaxed">
                {g.body}
              </p>
              <div className="md:col-span-2 md:text-right">
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink)] hover:text-[var(--accent)] underline underline-offset-4"
                >
                  See plan <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
