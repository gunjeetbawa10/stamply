import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

const faqs = [
  {
    q: "Do my customers have to download an app?",
    a: "God, no. Nobody wants an 87MB app cluttering their phone just to earn a free flat white. They scan your QR code, drop their name and email (phone optional), and save the pass directly into Apple Wallet or Google Wallet.",
  },
  {
    q: "Why shouldn't I just stick with paper punch cards?",
    a: "Because paper cards get washed with jeans, give you zero customer data, let your mate stamp himself six free coffees, and cannot nudge someone who hasn't stepped into your shop in three weeks.",
  },
  {
    q: "Do you charge extra when my customer list grows?",
    a: "No. Charging a local business more money for successfully growing its regulars is predatory. One flat GBP fee. Unlimited members. Unlimited stamps.",
  },
  {
    q: "What if my staff hate tech and panic during a rush?",
    a: "If they can unlock a phone, they can use Stamply. One screen, one big red Stamp button, under two seconds per customer.",
  },
  {
    q: "Why is registration invite-only right now?",
    a: "We are onboarding our first cohort of local shops directly so the product is battle-tested before we open the floodgates. Got a code? Use it on /register.",
  },
  {
    q: "Is this UK GDPR compliant?",
    a: "Yes. Separate unticked marketing consent at sign-up, full CSV/JSON export, 30-day permanent deletion, and zero data selling.",
  },
];

export default function FaqPage() {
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

        <div className="mt-12">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium"
          >
            Redeem invite code <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>
      </main>
    </div>
  );
}
