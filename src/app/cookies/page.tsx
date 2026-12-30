import Link from "next/link";
import { ArrowLeft, Cookie } from "lucide-react";

export default function CookiesPage() {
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
          <Cookie className="w-3.5 h-3.5" strokeWidth={1.5} /> Cookie Policy
        </p>
        <h1 className="font-display text-5xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
          No creepy <em className="italic font-normal">trackers.</em> Just the essentials.
        </h1>
        <p className="mt-5 text-lg text-[var(--ink-muted)] leading-relaxed">
          We hate 14-button cookie popups as much as you do. Stamply only sets strictly necessary
          session and local-storage tokens so you stay signed in and your dashboard remembers your shop.
        </p>

        <div className="mt-10 bg-[var(--surface)] border-2 border-[var(--ink)] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--ink)] font-mono text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Purpose</th>
                <th className="px-6 py-4">Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--rule)]">
              <tr>
                <td className="px-6 py-4 font-mono text-xs">sb-*-auth-token</td>
                <td className="px-6 py-4 text-[var(--ink-muted)]">Keeps shop owners and admins signed in securely.</td>
                <td className="px-6 py-4 font-mono text-xs text-[var(--success)]">Essential</td>
              </tr>
              <tr>
                <td className="px-6 py-4 font-mono text-xs">stamply_state_v1</td>
                <td className="px-6 py-4 text-[var(--ink-muted)]">Stores demo/pilot session state locally in your browser.</td>
                <td className="px-6 py-4 font-mono text-xs text-[var(--success)]">Essential</td>
              </tr>
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
