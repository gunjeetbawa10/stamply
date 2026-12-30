import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="bg-[var(--ink)] text-[var(--chalk)] border-t border-[var(--ink)]">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          <div className="lg:col-span-4 space-y-4">
            <p className="font-display text-3xl font-semibold tracking-tight">Stamply</p>
            <p className="text-sm text-zinc-400 max-w-xs leading-relaxed">
              Built in Preston by people who drink the coffee. Apple Wallet and Google Wallet
              passes for independent local shops — no customer apps, no per-customer fees.
            </p>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
              Preston Pilot · PR1 · UK
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
              Product
            </p>
            <ul className="space-y-2.5 text-sm text-zinc-200">
              <li><Link href="/features" className="hover:text-[var(--accent)] transition-colors">Features</Link></li>
              <li><Link href="/how-it-works" className="hover:text-[var(--accent)] transition-colors">How it works</Link></li>
              <li><Link href="/join" className="hover:text-[var(--accent)] transition-colors">Customer join demo</Link></li>
              <li><Link href="/scanner" className="hover:text-[var(--accent)] transition-colors">Staff scanner</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
              Business
            </p>
            <ul className="space-y-2.5 text-sm text-zinc-200">
              <li><Link href="/pricing" className="hover:text-[var(--accent)] transition-colors">Pricing</Link></li>
              <li><Link href="/sectors" className="hover:text-[var(--accent)] transition-colors">Sectors</Link></li>
              <li><Link href="/roi" className="hover:text-[var(--accent)] transition-colors">ROI calculator</Link></li>
              <li><Link href="/preston" className="hover:text-[var(--accent)] transition-colors">Preston pilot</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
              Access
            </p>
            <ul className="space-y-2.5 text-sm text-zinc-200">
              <li><Link href="/login" className="hover:text-[var(--accent)] transition-colors">Sign in</Link></li>
              <li><Link href="/register" className="hover:text-[var(--accent)] transition-colors">Invite registration</Link></li>
              <li><Link href="/dashboard" className="hover:text-[var(--accent)] transition-colors">Owner dashboard</Link></li>
              <li><Link href="/admin" className="hover:text-[var(--accent)] transition-colors">Super Admin</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
              Legal &amp; Help
            </p>
            <ul className="space-y-2.5 text-sm text-zinc-200">
              <li><Link href="/privacy" className="hover:text-[var(--accent)] transition-colors">Privacy policy</Link></li>
              <li><Link href="/terms" className="hover:text-[var(--accent)] transition-colors">Terms &amp; conditions</Link></li>
              <li><Link href="/cookies" className="hover:text-[var(--accent)] transition-colors">Cookie policy</Link></li>
              <li><Link href="/refunds" className="hover:text-[var(--accent)] transition-colors">Refunds &amp; cancellation</Link></li>
              <li><Link href="/faq" className="hover:text-[var(--accent)] transition-colors">FAQs</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-[11px] text-zinc-400">
          <p>© 2026 Stamply. All rights reserved. No data sold. No soggy cardboard.</p>
          <p>England &amp; Wales · UK GDPR Compliant</p>
        </div>
      </div>
    </footer>
  );
}
