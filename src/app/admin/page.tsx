"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  KeyRound,
  Plus,
  ShieldCheck,
  Stamp,
  Store,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import { generateInviteCode, loadState, saveState } from "@/lib/store";
import { SiteFooter } from "@/components/SiteFooter";
import { Business, InviteCode, StamplyState } from "@/lib/types";

export default function SuperAdminPage() {
  const [state, setState] = useState<StamplyState | null>(null);
  const [tab, setTab] = useState<"businesses" | "invites">("businesses");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [showNewBiz, setShowNewBiz] = useState(false);
  const [bizName, setBizName] = useState("");
  const [bizCategory, setBizCategory] = useState("Coffee Shop");
  const [bizReward, setBizReward] = useState("One free coffee on the house");
  const [bizStamps, setBizStamps] = useState(8);

  const [invPrefix, setInvPrefix] = useState("CAFE");
  const [invNote, setInvNote] = useState("");
  const [invMaxUses, setInvMaxUses] = useState(1);
  const [invBizId, setInvBizId] = useState<string>("");

  useEffect(() => {
    setState(loadState());
  }, []);

  if (!state) return null;

  const totalPasses = state.businesses.reduce((acc, b) => acc + b.activePasses, 0);
  const totalStamps = state.businesses.reduce((acc, b) => acc + b.totalStamps, 0);
  const activeInvites = state.inviteCodes.filter(
    (c) => c.isActive && c.usesCount < c.maxUses
  ).length;

  const updateState = (next: StamplyState) => {
    setState(next);
    saveState(next);
  };

  const handleCreateBusiness = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bizName.trim()) return;
    const newBiz: Business = {
      id: `biz-${Date.now()}`,
      name: bizName.trim(),
      slug: bizName.trim().toLowerCase().replace(/\s+/g, "-"),
      category: bizCategory,
      brandColor: "#17181B",
      accentColor: "#D9432F",
      logoEmoji: "",
      rewardTitle: bizReward || "Free item",
      stampsRequired: Number(bizStamps) || 8,
      activePasses: 0,
      totalStamps: 0,
      status: "pilot",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    updateState({ ...state, businesses: [newBiz, ...state.businesses] });
    setBizName("");
    setShowNewBiz(false);
  };

  const handleCycleStatus = (id: string) => {
    const order: Business["status"][] = ["pilot", "active", "paused"];
    const next = state.businesses.map((b) => {
      if (b.id !== id) return b;
      const nextStatus = order[(order.indexOf(b.status) + 1) % order.length];
      return { ...b, status: nextStatus };
    });
    updateState({ ...state, businesses: next });
  };

  const handleCreateInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const newInvite: InviteCode = {
      id: `inv-${Date.now()}`,
      code: generateInviteCode(invPrefix || "STMP"),
      businessId: invBizId || null,
      note: invNote.trim() || "Pilot invite code",
      maxUses: Number(invMaxUses) || 1,
      usesCount: 0,
      isActive: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    updateState({ ...state, inviteCodes: [newInvite, ...state.inviteCodes] });
    setInvNote("");
  };

  const handleToggleInvite = (id: string) => {
    const next = state.inviteCodes.map((c) =>
      c.id === id ? { ...c, isActive: !c.isActive } : c
    );
    updateState({ ...state, inviteCodes: next });
  };

  const handleDeleteInvite = (id: string) => {
    updateState({
      ...state,
      inviteCodes: state.inviteCodes.filter((c) => c.id !== id),
    });
  };

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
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
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--ink)]">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.5} />
              Super Admin
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs font-medium">
            <Link
              href="/dashboard"
              className="px-3.5 py-2 border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)]"
            >
              Owner View
            </Link>
            <Link
              href="/register"
              className="px-3.5 py-2 bg-[var(--ink)] text-[var(--chalk)] hover:opacity-90"
            >
              Test Invite Form
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-4xl font-medium tracking-tight">
              Super Admin Console
            </h1>
            <p className="text-sm text-[var(--ink-muted)] mt-1">
              Create shop profiles and control invite codes during the market test.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setTab("businesses");
              setShowNewBiz(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} /> New shop profile
          </button>
        </div>

        {/* KPIs */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 border border-[var(--rule)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule)] bg-[var(--surface)] mb-8">
          {[
            { label: "Total shops", value: state.businesses.length, icon: Store },
            { label: "Active passes", value: totalPasses.toLocaleString("en-GB"), icon: Wallet },
            { label: "Total stamps", value: totalStamps.toLocaleString("en-GB"), icon: Stamp },
            { label: "Active invites", value: activeInvites, icon: KeyRound },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div key={kpi.label} className="p-5">
                <div className="flex items-center justify-between text-[var(--ink-muted)] mb-3">
                  <span className="font-mono text-[11px] uppercase tracking-wider">
                    {kpi.label}
                  </span>
                  <Icon className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.5} />
                </div>
                <p className="font-mono text-3xl font-semibold tabular-nums text-[var(--ink)]">
                  {kpi.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 mb-6 border-b border-[var(--rule)] pb-3">
          <button
            type="button"
            onClick={() => setTab("businesses")}
            className={`px-4 py-2 text-sm font-medium cursor-pointer ${
              tab === "businesses"
                ? "bg-[var(--ink)] text-[var(--chalk)]"
                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            Shops ({state.businesses.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("invites")}
            className={`px-4 py-2 text-sm font-medium cursor-pointer ${
              tab === "invites"
                ? "bg-[var(--ink)] text-[var(--chalk)]"
                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            Invite Codes ({state.inviteCodes.length})
          </button>
        </div>

        {tab === "businesses" ? (
          <div className="space-y-5">
            {showNewBiz && (
              <form
                onSubmit={handleCreateBusiness}
                className="bg-[var(--surface)] border border-[var(--ink)] p-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4"
              >
                <div className="sm:col-span-2 lg:col-span-4 flex items-center justify-between">
                  <h2 className="font-display text-xl">Create shop profile</h2>
                  <button
                    type="button"
                    onClick={() => setShowNewBiz(false)}
                    className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div>
                  <label className="block font-mono text-[11px] uppercase text-[var(--ink-muted)] mb-1">
                    Shop name *
                  </label>
                  <input
                    required
                    value={bizName}
                    onChange={(e) => setBizName(e.target.value)}
                    placeholder="Mill & Bean Coffee"
                    className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[var(--ink-muted)] mb-1">
                    Sector
                  </label>
                  <input
                    value={bizCategory}
                    onChange={(e) => setBizCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[var(--ink-muted)] mb-1">
                    Reward
                  </label>
                  <input
                    value={bizReward}
                    onChange={(e) => setBizReward(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[var(--ink-muted)] mb-1">
                    Stamps needed
                  </label>
                  <input
                    type="number"
                    min={3}
                    max={20}
                    value={bizStamps}
                    onChange={(e) => setBizStamps(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] text-sm font-mono text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium cursor-pointer"
                  >
                    Create shop profile
                  </button>
                </div>
              </form>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {state.businesses.map((biz) => (
                <div
                  key={biz.id}
                  className="bg-[var(--surface)] border border-[var(--rule)] p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-xl font-medium">{biz.name}</h3>
                        <p className="text-xs text-[var(--ink-muted)] mt-0.5">{biz.category}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCycleStatus(biz.id)}
                        className={`px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider border cursor-pointer ${
                          biz.status === "active"
                            ? "border-[var(--success)] text-[var(--success)]"
                            : biz.status === "pilot"
                            ? "border-[var(--accent)] text-[var(--accent)]"
                            : "border-[var(--rule)] text-[var(--ink-muted)]"
                        }`}
                      >
                        {biz.status}
                      </button>
                    </div>

                    <div className="mt-4 pt-4 border-t border-[var(--rule)] text-xs text-[var(--ink-muted)] space-y-1">
                      <p>
                        Reward: <span className="text-[var(--ink)] font-medium">{biz.rewardTitle}</span>
                      </p>
                      <p>
                        Goal:{" "}
                        <span className="font-mono text-[var(--ink)]">
                          {biz.stampsRequired} stamps
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[var(--rule)] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3 font-mono text-[var(--ink-muted)] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" strokeWidth={1.5} /> {biz.activePasses}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Stamp className="w-3.5 h-3.5" strokeWidth={1.5} /> {biz.totalStamps}
                      </span>
                    </div>
                    <Link
                      href={`/dashboard?biz=${biz.id}`}
                      className="text-[var(--ink)] font-medium hover:text-[var(--accent)] underline underline-offset-4"
                    >
                      Open dashboard
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <form
              onSubmit={handleCreateInvite}
              className="bg-[var(--surface)] border border-[var(--rule)] p-6 grid sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
            >
              <div>
                <label className="block font-mono text-[11px] uppercase text-[var(--ink-muted)] mb-1">
                  Prefix
                </label>
                <input
                  value={invPrefix}
                  onChange={(e) => setInvPrefix(e.target.value.toUpperCase())}
                  maxLength={6}
                  className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] font-mono text-sm uppercase text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase text-[var(--ink-muted)] mb-1">
                  Link to shop
                </label>
                <select
                  value={invBizId}
                  onChange={(e) => setInvBizId(e.target.value)}
                  className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                >
                  <option value="">Any (new shop)</option>
                  {state.businesses.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase text-[var(--ink-muted)] mb-1">
                  Max uses
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={invMaxUses}
                  onChange={(e) => setInvMaxUses(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] font-mono text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase text-[var(--ink-muted)] mb-1">
                  Note
                </label>
                <input
                  value={invNote}
                  onChange={(e) => setInvNote(e.target.value)}
                  placeholder="Owner name / street"
                  className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <KeyRound className="w-4 h-4" strokeWidth={1.5} /> Generate
              </button>
            </form>

            <div className="bg-[var(--surface)] border border-[var(--rule)] overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--rule)] font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                  <tr>
                    <th className="px-5 py-3.5">Invite code</th>
                    <th className="px-5 py-3.5">Linked shop</th>
                    <th className="px-5 py-3.5">Note</th>
                    <th className="px-5 py-3.5">Uses</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--rule)]">
                  {state.inviteCodes.map((inv) => {
                    const biz = state.businesses.find((b) => b.id === inv.businessId);
                    const usable = inv.isActive && inv.usesCount < inv.maxUses;
                    return (
                      <tr key={inv.id} className="hover:bg-[var(--paper)]">
                        <td className="px-5 py-4 font-mono text-[var(--ink)] font-semibold">
                          <div className="flex items-center gap-2">
                            {inv.code}
                            <button
                              type="button"
                              onClick={() => handleCopy(inv.code, inv.id)}
                              className="text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                              title="Copy code"
                            >
                              {copiedId === inv.id ? (
                                <Check className="w-3.5 h-3.5 text-[var(--success)]" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-[var(--ink)]">
                          {biz ? biz.name : "New shop sign-up"}
                        </td>
                        <td className="px-5 py-4 text-[var(--ink-muted)] text-xs">{inv.note}</td>
                        <td className="px-5 py-4 font-mono tabular-nums text-[var(--ink)]">
                          {inv.usesCount}/{inv.maxUses}
                        </td>
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => handleToggleInvite(inv.id)}
                            className={`px-2 py-0.5 font-mono text-[10px] uppercase border cursor-pointer ${
                              usable
                                ? "border-[var(--success)] text-[var(--success)]"
                                : "border-[var(--rule)] text-[var(--ink-muted)]"
                            }`}
                          >
                            {usable ? "Active" : "Closed"}
                          </button>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteInvite(inv.id)}
                            className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--accent)] cursor-pointer"
                            title="Delete invite code"
                          >
                            <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
      <div className="mt-auto">
        <SiteFooter />
      </div>
    </div>
  );
}
