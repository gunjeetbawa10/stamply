import { Cookie } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-16">
        <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
          <Cookie className="w-3.5 h-3.5" strokeWidth={1.5} /> Cookie Policy
        </p>
        <h1 className="font-display text-5xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
          No creepy <em className="italic font-normal">trackers.</em> Just the essentials.
        </h1>

        <div className="mt-8 p-6 bg-[var(--surface)] border-2 border-[var(--ink)] shadow-[6px_6px_0px_#DDD6C8]">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--success)] font-semibold">
            Plain-English Summary
          </p>
          <p className="mt-2 text-sm text-[var(--ink)] leading-relaxed">
            We only use strictly necessary authentication and session storage so you stay
            logged in. Zero third-party ad pixels, zero cross-site retargeting.
          </p>
        </div>

        <div className="mt-10 bg-[var(--surface)] border-2 border-[var(--ink)] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--ink)] font-mono text-xs uppercase tracking-wider bg-[var(--paper)]">
              <tr>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Purpose</th>
                <th className="px-6 py-4">Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--rule)]">
              <tr>
                <td className="px-6 py-4 font-mono text-xs">sb-*-auth-token</td>
                <td className="px-6 py-4 text-[var(--ink-muted)]">
                  Keeps shop owners and admins signed in securely.
                </td>
                <td className="px-6 py-4 font-mono text-xs text-[var(--success)]">Essential</td>
              </tr>
              <tr>
                <td className="px-6 py-4 font-mono text-xs">stamply_state_v1</td>
                <td className="px-6 py-4 text-[var(--ink-muted)]">
                  Stores local pilot/demo session state in your browser.
                </td>
                <td className="px-6 py-4 font-mono text-xs text-[var(--success)]">Essential</td>
              </tr>
            </tbody>
          </table>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
