import Link from "next/link";
import { Cookie, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const cookieRows = [
  {
    name: "sb-*-auth-token",
    provider: "Stamply / Supabase",
    purpose: "Maintains encrypted authentication sessions for shop owners, staff scanners, and Super Admins.",
    duration: "Session / 7 days",
    category: "Strictly Necessary",
  },
  {
    name: "stamply_state_v1",
    provider: "Stamply (Local Storage)",
    purpose: "Persists interactive pilot demo state (sample shops, invites, and test stamps) locally in your browser.",
    duration: "Persistent until cleared",
    category: "Strictly Necessary",
  },
  {
    name: "stamply_cookie_pref",
    provider: "Stamply",
    purpose: "Remembers your consent preference so we don't nag you with popups on every page load.",
    duration: "12 months",
    category: "Strictly Necessary",
  },
  {
    name: "ph_* (Consent-Gated Only)",
    provider: "PostHog (EU Cloud)",
    purpose: "Aggregated product performance analytics — NEVER loaded unless you explicitly opt in.",
    duration: "Disabled by default",
    category: "Optional Analytics",
  },
];

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <SiteHeader />

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-16">
        <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
          <Cookie className="w-3.5 h-3.5" strokeWidth={1.5} /> Cookie Policy · UK PECR Compliant
        </p>
        <h1 className="font-display text-5xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
          Zero creepy <em className="italic font-normal">trackers.</em> Strictly what works.
        </h1>
        <p className="mt-4 font-mono text-xs text-[var(--ink-muted)]">
          Effective: 30 December 2026 · Zero Meta Pixel · Zero Google Ads Retargeting
        </p>

        <div className="mt-8 p-6 bg-[var(--ink)] text-[var(--chalk)] border-2 border-[var(--ink)] shadow-[8px_8px_0px_#D9432F]">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--accent)] font-semibold">
            <ShieldCheck className="w-4 h-4" /> Our Hard Line on Cookies
          </p>
          <p className="mt-2.5 text-sm text-zinc-200 leading-relaxed">
            Most SaaS websites dump 40 third-party ad trackers onto your browser before you
            even scroll. We refuse to do that. Stamply runs on strictly necessary session tokens
            only — zero ad networks, zero cross-site surveillance, zero dark-pattern consent
            banners.
          </p>
        </div>

        <h2 className="font-display text-3xl font-medium mt-12 mb-4">
          Every cookie &amp; storage token we use
        </h2>

        <div className="bg-[var(--surface)] border-2 border-[var(--ink)] overflow-x-auto shadow-[6px_6px_0px_#DDD6C8]">
          <table className="w-full text-left text-sm min-w-[640px]">
            <thead className="border-b-2 border-[var(--ink)] font-mono text-[11px] uppercase tracking-wider bg-[var(--paper)]">
              <tr>
                <th className="px-5 py-4">Token Name</th>
                <th className="px-5 py-4">Purpose</th>
                <th className="px-5 py-4">Duration</th>
                <th className="px-5 py-4">Category</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--rule)]">
              {cookieRows.map((row) => (
                <tr key={row.name}>
                  <td className="px-5 py-4 font-mono text-xs font-semibold text-[var(--ink)]">
                    {row.name}
                    <span className="block font-normal text-[10px] text-[var(--ink-muted)] mt-0.5">
                      {row.provider}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs text-[var(--ink-muted)] leading-relaxed">
                    {row.purpose}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-[var(--ink)] whitespace-nowrap">
                    {row.duration}
                  </td>
                  <td className="px-5 py-4 font-mono text-[11px] whitespace-nowrap">
                    <span
                      className={
                        row.category === "Strictly Necessary"
                          ? "text-[var(--success)] font-semibold"
                          : "text-[var(--ink-muted)]"
                      }
                    >
                      {row.category}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-12 divide-y divide-[var(--rule)] border-t border-b border-[var(--ink)]">
          <section className="py-6">
            <h3 className="font-display text-2xl font-medium">
              1. Why strictly necessary cookies do not require prior opt-in
            </h3>
            <p className="mt-2 text-base text-[var(--ink-muted)] leading-relaxed">
              Under Regulation 6 of UK PECR, cookies strictly necessary to provide a service
              explicitly requested by the user (such as keeping your dashboard logged in or
              running the staff scanner) are exempt from consent banners. Any non-essential
              analytics remain strictly disabled unless you explicitly consent.
            </p>
          </section>
          <section className="py-6">
            <h3 className="font-display text-2xl font-medium">
              2. How to wipe or block cookies anytime
            </h3>
            <p className="mt-2 text-base text-[var(--ink-muted)] leading-relaxed">
              You can clear or block cookies and local storage at any time inside Chrome, Safari,
              Firefox, or Edge settings. Note that blocking strictly necessary auth tokens will
              prevent you from staying signed into the Owner Dashboard or Super Admin Console.
            </p>
          </section>
        </div>

        <div className="mt-10 flex flex-wrap gap-4 font-mono text-xs text-[var(--ink-muted)]">
          <Link href="/privacy" className="underline hover:text-[var(--ink)]">Privacy Policy</Link>
          <Link href="/terms" className="underline hover:text-[var(--ink)]">Terms &amp; Conditions</Link>
          <Link href="/refunds" className="underline hover:text-[var(--ink)]">Cancellation &amp; Refunds</Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
