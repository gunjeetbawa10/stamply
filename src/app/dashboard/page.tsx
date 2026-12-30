"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Copy,
  Gift,
  Plus,
  QrCode,
  ShieldCheck,
  Stamp,
  Users,
} from "lucide-react";
import {
  CardDesignStyle,
  WalletPassPreview,
} from "@/components/WalletPassPreview";
import { SiteFooter } from "@/components/SiteFooter";
import { loadState, saveState } from "@/lib/store";
import { StamplyState } from "@/lib/types";

export default function OwnerDashboardPage() {
  const [state, setState] = useState<StamplyState | null>(null);
  const [selectedBizId, setSelectedBizId] = useState<string>("biz-amber-roast");
  const [copiedJoin, setCopiedJoin] = useState(false);

  useEffect(() => {
    const loaded = loadState();
    setState(loaded);
    const params = new URLSearchParams(window.location.search);
    const bizParam = params.get("biz");
    if (bizParam && loaded.businesses.some((b) => b.id === bizParam)) {
      setSelectedBizId(bizParam);
    } else if (loaded.session?.businessId) {
      setSelectedBizId(loaded.session.businessId);
    } else if (loaded.businesses[0]) {
      setSelectedBizId(loaded.businesses[0].id);
    }
  }, []);

  if (!state) return null;

  const business =
    state.businesses.find((b) => b.id === selectedBizId) || state.businesses[0];
  const customers = state.customers.filter((c) => c.businessId === business?.id);
  const lapsedCount = customers.filter((c) => c.lastVisitDaysAgo >= 21).length;
  const totalRedeemed = customers.reduce((acc, c) => acc + c.rewardsRedeemed, 0);

  const returnedVisits = customers.filter((c) => c.lastVisitDaysAgo <= 7).length * 4;
  const estNetPounds = Math.max(0, Math.round(returnedVisits * 6 - totalRedeemed * 2.1));

  const handleAddStampToCustomer = (customerId: string) => {
    if (!business) return;
    const nextCustomers = state.customers.map((c) => {
      if (c.id !== customerId) return c;
      const nextStamps = c.stamps + 1;
      if (nextStamps >= business.stampsRequired) {
        return {
          ...c,
          stamps: 0,
          totalVisits: c.totalVisits + 1,
          rewardsRedeemed: c.rewardsRedeemed + 1,
          lastVisitDaysAgo: 0,
        };
      }
      return {
        ...c,
        stamps: nextStamps,
        totalVisits: c.totalVisits + 1,
        lastVisitDaysAgo: 0,
      };
    });

    const nextBusinesses = state.businesses.map((b) =>
      b.id === business.id ? { ...b, totalStamps: b.totalStamps + 1 } : b
    );

    const next = { ...state, customers: nextCustomers, businesses: nextBusinesses };
    setState(next);
    saveState(next);
  };

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <header className="sticky top-0 z-40 border-b border-[var(--rule)] bg-[var(--paper)]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="font-display text-2xl font-semibold">
              Stamply
            </Link>
            <span className="text-[var(--rule)]">/</span>
            <select
              value={business?.id || ""}
              onChange={(e) => setSelectedBizId(e.target.value)}
              className="bg-[var(--surface)] border border-[var(--rule)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
            >
              {state.businesses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/scanner"
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)]"
            >
              <QrCode className="w-3.5 h-3.5" strokeWidth={1.5} /> Staff scanner
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-2 border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)]"
            >
              <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.5} /> Super Admin
            </Link>
          </div>
        </div>
      </header>

      {business && (
        <main className="max-w-6xl mx-auto px-6 py-10 grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <div>
              <h1 className="font-display text-4xl font-medium tracking-tight">
                {business.name}
              </h1>
              <p className="text-sm text-[var(--ink-muted)] mt-1">
                {business.category} · Reward: {business.rewardTitle} ({business.stampsRequired} stamps)
              </p>
            </div>

            {/* ROI Card */}
            <div className="bg-[var(--surface)] border border-[var(--ink)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  Estimated net return (monthly)
                </p>
                <p className="font-mono text-4xl font-semibold text-[var(--success)] tabular-nums mt-1">
                  £{estNetPounds.toLocaleString("en-GB")}
                </p>
              </div>
              <p className="text-xs text-[var(--ink-muted)] max-w-xs leading-relaxed">
                Calculated from returning members × £6.00 average spend, less estimated
                reward ingredient cost (35%). Updated live as your team stamps passes.
              </p>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--rule)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule)] bg-[var(--surface)]">
              {[
                { label: "Members", value: business.activePasses, icon: Users },
                { label: "Stamps", value: business.totalStamps, icon: Stamp },
                { label: "Redeemed", value: totalRedeemed, icon: Gift },
                { label: "Lapsed (21d+)", value: lapsedCount, icon: AlertCircle },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="p-4">
                    <div className="flex items-center justify-between text-[var(--ink-muted)] mb-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider">
                        {stat.label}
                      </span>
                      <Icon className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.5} />
                    </div>
                    <p className="font-mono text-2xl font-semibold tabular-nums text-[var(--ink)]">
                      {stat.value}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Customers Table */}
            <div className="bg-[var(--surface)] border border-[var(--rule)] overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--rule)] flex items-center justify-between">
                <h2 className="font-medium text-sm">
                  Pass holders ({customers.length})
                </h2>
                <Link
                  href="/scanner"
                  className="font-mono text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink)] inline-flex items-center gap-1"
                >
                  <QrCode className="w-3.5 h-3.5" strokeWidth={1.5} /> Open scanner
                </Link>
              </div>

              {customers.length === 0 ? (
                <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
                  No members have added this wallet pass yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[var(--rule)] font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                      <tr>
                        <th className="px-5 py-3">Member</th>
                        <th className="px-5 py-3">Wallet</th>
                        <th className="px-5 py-3">Stamps</th>
                        <th className="px-5 py-3">Last visit</th>
                        <th className="px-5 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--rule)]">
                      {customers.map((c) => {
                        const isLapsed = c.lastVisitDaysAgo >= 21;
                        return (
                          <tr key={c.id} className="hover:bg-[var(--paper)]">
                            <td className="px-5 py-3.5">
                              <p className="font-medium text-[var(--ink)]">{c.name}</p>
                              <p className="text-[11px] text-[var(--ink-muted)]">{c.contact}</p>
                            </td>
                            <td className="px-5 py-3.5 font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                              {c.walletType}
                            </td>
                            <td className="px-5 py-3.5 font-mono tabular-nums font-semibold">
                              {c.stamps}/{business.stampsRequired}
                            </td>
                            <td className="px-5 py-3.5 font-mono text-xs">
                              {c.lastVisitDaysAgo === 0 ? (
                                <span className="text-[var(--success)]">Today</span>
                              ) : isLapsed ? (
                                <span className="text-[var(--accent)]">
                                  {c.lastVisitDaysAgo}d ago · Lapsed
                                </span>
                              ) : (
                                <span className="text-[var(--ink-muted)]">
                                  {c.lastVisitDaysAgo}d ago
                                </span>
                              )}
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <button
                                type="button"
                                onClick={() => handleAddStampToCustomer(c.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-xs font-medium cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" strokeWidth={1.5} /> Stamp
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Pass Preview + Shareable Customer Join Link */}
          <div className="lg:col-span-4 space-y-5">
            <div className="bg-[var(--surface)] border-2 border-[var(--ink)] p-4 space-y-3 shadow-[5px_5px_0px_#DDD6C8]">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent)] font-semibold">
                Live Customer QR Link
              </p>
              <p className="font-mono text-xs text-[var(--ink)] break-all bg-[var(--paper)] border border-[var(--rule)] px-2.5 py-2">
                /join/{business.slug}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(
                      `${window.location.origin}/join/${business.slug}`
                    );
                    setCopiedJoin(true);
                    setTimeout(() => setCopiedJoin(false), 1800);
                  }}
                  className="py-2 px-2.5 border border-[var(--ink)] bg-[var(--paper)] text-xs font-medium inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  {copiedJoin ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--success)]" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy URL
                    </>
                  )}
                </button>
                <Link
                  href={`/join/${business.slug}`}
                  className="py-2 px-2.5 bg-[var(--ink)] text-[var(--chalk)] text-xs font-medium inline-flex items-center justify-center gap-1 hover:bg-[var(--accent)] transition-colors"
                >
                  Open Join <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)] text-center">
              Live wallet pass preview
            </p>
            <WalletPassPreview
              businessName={business.name}
              rewardTitle={business.rewardTitle}
              designStyle={(business.designId as CardDesignStyle) || "classic"}
              totalStamps={business.stampsRequired}
              headerBg={business.brandColor}
              accentColor={business.accentColor}
              logoUrl={business.logoUrl}
              photoUrl={business.photoUrl}
              interactive
            />
          </div>
        </main>
      )}
      <div className="mt-auto">
        <SiteFooter />
      </div>
    </div>
  );
}
