import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const faqs = [
  {
    q: "Do my customers have to download an app?",
    a: "God, no. Nobody wants an 87MB app cluttering their phone just to earn a free flat white. They scan your QR code, drop their first name and email (phone optional), and save the pass directly into Apple Wallet or Google Wallet.",
  },
  {
    q: "Why shouldn't I just stick with paper punch cards?",
    a: "Because paper cards get washed with jeans, give you zero customer data, let your mate stamp himself six free coffees, and cannot nudge someone who hasn't stepped into your shop in three weeks.",
  },
  {
    q: "Is there a free trial?",
    a: "Yes — every paid plan starts with a 14-day free trial with zero card required upfront (plus our Free tier stays £0 forever for up to 100 members). We remind you on days 10, 12, and 13 so there are never any surprise charges.",
  },
  {
    q: "Do you charge extra when my customer list grows?",
    a: "No. Charging a local business more money for successfully growing its regulars feels backwards. Flat GBP pricing, zero commission, zero per-customer fees.",
  },
  {
    q: "How does Measured Uplift work?",
    a: "When you send a win-back message to lapsed regulars, we automatically hold back a random 10% control group. Then we compare the return rate of both groups so you see real incremental visits — not guesses.",
  },
  {
    q: "What is the Preston Shared Card?",
    a: "An optional neighbourhood pass that lets regulars earn across participating independent shops in Preston — e.g. earn at your café and spend at the barber down the road.",
  },
  {
    q: "What if my staff hate tech and panic during a rush?",
    a: "If they can unlock a phone, they can use Stamply. One screen, one big red Stamp button, under two seconds per customer, with offline queuing if the Wi-Fi drops.",
  },
  {
    q: "Why is registration invite-only right now?",
    a: "We are onboarding our first cohort of local shops directly so the product is battle-tested before we open the floodgates. Got a code? Use it on /register.",
  },
  {
    q: "Is this UK GDPR compliant?",
    a: "Yes. Separate unticked marketing consent at sign-up, full CSV/JSON export, 30-day permanent deletion, zero personal info on Wallet passes, and a signed Data Processing Agreement.",
  },
];

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-16">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
          FAQs · No corporate waffle
        </p>
        <h1 className="font-display text-5xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
          Straight answers to <em className="italic font-normal">blunt</em> questions.
        </h1>

        <div className="mt-12 divide-y divide-[var(--rule)] border-t border-b border-[var(--ink)]">
          {faqs.map((item) => (
            <div key={item.q} className="py-7">
              <h2 className="font-display text-2xl font-medium">{item.q}</h2>
              <p className="mt-2.5 text-base text-[var(--ink-muted)] leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium"
          >
            Start free <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 px-6 py-3.5 border-2 border-[var(--ink)] text-sm font-medium hover:bg-[var(--ink)] hover:text-[var(--chalk)] transition-colors"
          >
            View pricing
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
