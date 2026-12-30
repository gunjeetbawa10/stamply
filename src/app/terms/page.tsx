import Link from "next/link";
import { Gavel, ShieldAlert } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const clauses = [
  {
    num: "01",
    title: "Binding Agreement & Eligibility",
    body: "By creating an account, redeeming an invite code, issuing Wallet passes, or accessing Stamply ('we', 'us', 'our'), you enter a legally binding contract under the laws of England and Wales. You warrant that you are at least 18 years old and legally authorised to bind the business entity you register. If you do not agree to every single clause here, close this tab immediately and do not use our platform.",
  },
  {
    num: "02",
    title: "Invite-Only Pilot & Right to Refuse Service",
    body: "During our pilot rollout, registration requires a valid Super Admin invite code. Sharing, reselling, brute-forcing, or transferring invite codes without written consent is strictly prohibited. We reserve the absolute right to refuse onboarding, revoke pilot access, or adjust pilot features at any time without liability.",
  },
  {
    num: "03",
    title: "Zero-Tolerance Acceptable Use & Anti-Abuse Policy",
    body: "You may ONLY use Stamply to run genuine loyalty programmes for legitimate businesses. The following actions result in IMMEDIATE, PERMANENT ACCOUNT TERMINATION without notice or refund: (a) scraping, reverse-engineering, or cloning our pass templates or APIs; (b) spoofing stamps, bypassing rotating QR anti-fraud windows, or fabricating customer data; (c) sending unsolicited marketing messages to individuals who did not tick the separate opt-in checkbox; (d) running pyramid schemes, adult content, unlawful gambling, counterfeit goods, or fraudulent promotions; or (e) attempting to probe, overload, or access another merchant's database records.",
  },
  {
    num: "04",
    title: "Merchant Sole Responsibility for Rewards & Consumer Law",
    body: "Stamply is strictly a software provider. You — the merchant — are 100% responsible for honouring every stamp, points balance, coupon, prepaid pack, and reward promised on your passes in compliance with the UK Consumer Rights Act 2015. If a customer disputes a reward, pricing, allergy, food quality, or service issue, that dispute is strictly between you and your customer. You agree to indemnify and hold Stamply completely harmless against any customer claim, fine, or chargeback arising from your loyalty rules or failure to honour a reward.",
  },
  {
    num: "05",
    title: "Zero Commission, Stripe Direct Payouts & Prepaid Liabilities",
    body: "Where you sell prepaid packs, gift cards, or memberships using your connected Stripe account, customer funds flow directly to your own Stripe account — Stamply never holds client funds and charges 0% transaction commission. You remain solely responsible for accounting for VAT, deferred revenue, unredeemed gift card liabilities, Stripe processing fees, and customer refunds.",
  },
  {
    num: "06",
    title: "Third-Party Platform Dependencies (Apple Wallet & Google Wallet)",
    body: "Digital passes operate via Apple Wallet (PassKit / APNs) and Google Wallet APIs. Geopush lock-screen surfacing, notification delivery frequency (including Google's 3-updates-per-24-hour cap and Apple's 10-location pass limit), and OS display behaviour are controlled solely by Apple Inc. and Google LLC. We explicitly disclaim any guarantee that a pass notification will appear at a specific metre radius or exact timestamp.",
  },
  {
    num: "07",
    title: "Strict Anti-Spam & Deliverability Protection",
    body: "If your outbound Wallet push messages, emails, or SMS campaigns generate elevated opt-out rates, spam complaints, or breach Apple/Google Wallet guidelines, we may immediately throttle or suspend your messaging privileges to protect platform-wide deliverability for honest shops.",
  },
  {
    num: "08",
    title: "Intellectual Property & No Copying",
    body: "All software, UI designs, pass signing infrastructure, copy, trademarks, and underlying code remain the exclusive intellectual property of Stamply. You grant us a limited licence to display your shop name, logo, and reward text solely to render your Wallet passes and counter QR stands. You retain 100% ownership of your customer database.",
  },
  {
    num: "09",
    title: "Subscriptions, Trial Expiry & Non-Payment",
    body: "Paid plans include a 30-day free trial with no card required upfront. If you choose to continue after day 30, subscription fees are billed in advance in GBP (£). Failed payments that remain unresolved after 7 days will result in automatic pass suspension (customers will see an inactive pass notice) until the balance is cleared. Extra message usage beyond monthly plan allowances is billed transparently at cost + 20%.",
  },
  {
    num: "10",
    title: "Immediate Suspension & Termination",
    body: "You may cancel anytime in two clicks from your dashboard. We may suspend or terminate your account immediately for material breach of these Terms, suspected fraud, abusive behaviour towards our team, or legal compulsion. Upon lawful termination, you have 30 days to export your customer list before permanent deletion.",
  },
  {
    num: "11",
    title: "Strict Limitation of Liability & Disclaimer of Warranties",
    body: "Stamply is provided 'AS IS' and 'AS AVAILABLE' without implied warranties of uninterrupted uptime, increased footfall, or guaranteed revenue. To the fullest extent permitted by UK law, we are NEVER liable for indirect, consequential, or special damages, loss of profit, loss of goodwill, or business interruption. Our aggregate maximum liability for any and all claims combined is strictly capped at the total subscription fees actually paid by you to Stamply in the three (3) calendar months immediately preceding the event giving rise to the claim. Nothing in these Terms excludes liability for death or personal injury caused by negligence or fraud.",
  },
  {
    num: "12",
    title: "Governing Law, Jurisdiction & Severability",
    body: "These Terms and any non-contractual obligations arising from them are governed exclusively by the laws of England and Wales. Both parties submit to the exclusive jurisdiction of the courts of England and Wales. If any provision is held unenforceable, the remaining clauses continue in full force.",
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <SiteHeader />

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-16">
        <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
          <Gavel className="w-3.5 h-3.5" strokeWidth={1.5} /> Terms &amp; Conditions · Ironclad Edition
        </p>
        <h1 className="font-display text-5xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
          Play fair. Honour your <em className="italic font-normal">rewards.</em>
        </h1>
        <p className="mt-4 font-mono text-xs text-[var(--ink-muted)]">
          Effective: 30 December 2026 · Jurisdiction: England &amp; Wales · Contact: legal@stamply.co.uk
        </p>

        {/* Plain-English Aggressive Summary Box */}
        <div className="mt-8 p-6 bg-[var(--ink)] text-[var(--chalk)] border-2 border-[var(--ink)] shadow-[8px_8px_0px_#D9432F]">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--accent)] font-semibold">
            <ShieldAlert className="w-4 h-4" /> The Blunt Summary (Still Read All 12 Clauses)
          </p>
          <ul className="mt-3 space-y-2 text-sm text-zinc-200 leading-relaxed">
            <li>• Run an honest loyalty programme and honour every reward you promise.</li>
            <li>• Spam, scrape, spoof stamps, or abuse invite codes = instant permanent ban, £0 refund.</li>
            <li>• You own 100% of your customer data and handle all customer reward disputes.</li>
            <li>• Our total liability is strictly capped at your last 3 months of subscription fees.</li>
          </ul>
        </div>

        <div className="mt-12 divide-y divide-[var(--rule)] border-t-2 border-b-2 border-[var(--ink)]">
          {clauses.map((c) => (
            <section key={c.num} className="py-7">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs font-bold text-[var(--accent)]">{c.num}</span>
                <h2 className="font-display text-2xl font-medium">{c.title}</h2>
              </div>
              <p className="mt-3 text-base text-[var(--ink-muted)] leading-relaxed">{c.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-4 font-mono text-xs text-[var(--ink-muted)]">
          <Link href="/privacy" className="underline hover:text-[var(--ink)]">Privacy Policy</Link>
          <Link href="/cookies" className="underline hover:text-[var(--ink)]">Cookie Policy</Link>
          <Link href="/refunds" className="underline hover:text-[var(--ink)]">Cancellation &amp; Refunds</Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
