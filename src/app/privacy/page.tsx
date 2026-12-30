import Link from "next/link";
import { Lock, ShieldAlert } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const sections = [
  {
    num: "01",
    title: "Our Ironclad Non-Negotiable: Zero Data Selling",
    body: "Stamply NEVER sells, rents, brokers, trades, or cross-markets customer lists to third-party advertisers, data brokers, or competing local businesses. Our entire business model is transparent monthly SaaS subscriptions paid by shop owners. If another loyalty tool is 'suspiciously cheap', ask who they're selling your regulars' emails to. We don't play that game.",
  },
  {
    num: "02",
    title: "Data Controller vs Data Processor (UK GDPR)",
    body: "For end-customer loyalty records collected at a shop's QR join page, the local business ('Merchant') is the Data Controller and Stamply acts strictly as a Data Processor under UK GDPR and the Data Protection Act 2018. For shop owner account details, billing records, and website enquiries, Stamply is the Data Controller. A binding Data Processing Agreement (DPA) is built into every merchant account from day one.",
  },
  {
    num: "03",
    title: "Exact Personal Data We Collect — And What We Refuse to Expose",
    body: "We collect strictly minimal data: (a) Customer join data: first name, email address, optional mobile number, separate unticked marketing consent timestamp & source, stamp/points balance, and visit timestamps; (b) Merchant data: owner/staff names, work email, business address, Stripe customer ID (we NEVER store raw credit card numbers); (c) Security audit logs: staff scanner IDs, rotating code usage, and rate-limit hashes. CRITICAL SECURITY RULE: Zero personal data (no name, email, or phone number) is embedded in Wallet pass URLs or unencrypted pass barcode payloads.",
  },
  {
    num: "04",
    title: "Lawful Bases Under UK GDPR Article 6 & PECR",
    body: "We process core loyalty card data under Performance of a Contract (issuing and updating the requested Wallet pass) and Legitimate Interests (preventing stamp fraud and securing our infrastructure). Marketing emails, SMS, and promotional Wallet nudges are processed EXCLUSIVELY under explicit, affirmative, unticked Consent in full compliance with UK PECR (Privacy and Electronic Communications Regulations). Withdraw consent in one click at any time.",
  },
  {
    num: "05",
    title: "Strict Row-Level Security & Tenant Isolation",
    body: "Every Postgres table in our EU/UK-region database is enforced by mandatory Row-Level Security (RLS) keyed by business_id. No merchant can ever query, export, or inspect another shop's member list. All data is encrypted in transit (TLS 1.3) and at rest (AES-256). Personal data is scrubbed from application error logs.",
  },
  {
    num: "06",
    title: "Vetted Sub-Processors & UK/EU Data Residency",
    body: "We only share data with tightly vetted infrastructure sub-processors under written DPAs: Supabase (EU/UK Postgres & Auth), Vercel (UK/EU hosting), Stripe (PCI-DSS Level 1 billing), Apple Inc. & Google LLC (Wallet pass delivery), and Resend/Postmark or Twilio (only when messaging is enabled). We never authorise sub-processors to train AI models on your customer lists.",
  },
  {
    num: "07",
    title: "Retention & Guaranteed 30-Day Permanent Purge",
    body: "We do not hoard dead data forever. Active member records are kept only while the merchant remains active or until a customer requests deletion. When a customer asks to be erased — or when a merchant cancels and exports their list — we permanently purge personal identifiers within 30 calendar days, retaining only minimal anonymised accounting/audit logs required by HMRC or UK law.",
  },
  {
    num: "08",
    title: "Your Legal Rights (SAR, Erasure, Portability, Objection)",
    body: "Under UK GDPR, every individual has the right to: (1) access a copy of their data (Subject Access Request); (2) correct inaccurate details; (3) demand permanent erasure ('right to be forgotten'); (4) restrict or object to processing; (5) export data in machine-readable CSV/JSON format; and (6) withdraw marketing consent instantly. Email privacy@stamply.co.uk — we respond within 72 hours and always well inside the statutory 30-day deadline.",
  },
  {
    num: "09",
    title: "72-Hour Data Breach Notification Commitment",
    body: "In the unlikely event of a personal data breach affecting merchant or customer records, we will notify affected Data Controllers without undue delay and assist with statutory ICO reporting within the 72-hour UK GDPR window.",
  },
  {
    num: "10",
    title: "Right to Complain to the ICO",
    body: "If you believe we have mishandled your personal data and we fail to resolve your concern directly via privacy@stamply.co.uk, you have the absolute right to lodge a complaint with the UK Information Commissioner's Office (ICO) at ico.org.uk or by calling 0303 123 1113.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <SiteHeader />

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-16">
        <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
          <ShieldAlert className="w-3.5 h-3.5" strokeWidth={1.5} /> Privacy Policy · UK GDPR &amp; DPA 2018
        </p>
        <h1 className="font-display text-5xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
          Your data is <em className="italic font-normal">not</em> our product.
        </h1>
        <p className="mt-4 font-mono text-xs text-[var(--ink-muted)]">
          Effective: 30 December 2026 · UK GDPR &amp; PECR Compliant · Privacy Desk: privacy@stamply.co.uk
        </p>

        {/* Plain-English Aggressive Summary Box */}
        <div className="mt-8 p-6 bg-[var(--ink)] text-[var(--chalk)] border-2 border-[var(--ink)] shadow-[8px_8px_0px_#2F7D4F]">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--success)] font-semibold">
            <Lock className="w-4 h-4" /> Zero-BS Privacy Guarantees
          </p>
          <ul className="mt-3 space-y-2 text-sm text-zinc-200 leading-relaxed">
            <li>• 0% data selling, 0% ad-broker sharing, 0% AI training on your customer lists.</li>
            <li>• Shop owners own 100% of their customer database and can export every row anytime.</li>
            <li>• Zero personal data exposed on Apple/Google Wallet pass URLs or barcodes.</li>
            <li>• Permanent deletion guaranteed within 30 days of any request.</li>
          </ul>
        </div>

        <div className="mt-12 divide-y divide-[var(--rule)] border-t-2 border-b-2 border-[var(--ink)]">
          {sections.map((s) => (
            <section key={s.num} className="py-7">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs font-bold text-[var(--accent)]">{s.num}</span>
                <h2 className="font-display text-2xl font-medium">{s.title}</h2>
              </div>
              <p className="mt-3 text-base text-[var(--ink-muted)] leading-relaxed">{s.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-4 font-mono text-xs text-[var(--ink-muted)]">
          <Link href="/terms" className="underline hover:text-[var(--ink)]">Terms &amp; Conditions</Link>
          <Link href="/cookies" className="underline hover:text-[var(--ink)]">Cookie Policy</Link>
          <Link href="/refunds" className="underline hover:text-[var(--ink)]">Cancellation &amp; Refunds</Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
