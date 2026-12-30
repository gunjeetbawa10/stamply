"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  CreditCard,
  KeyRound,
  Plus,
  Settings2,
  ShieldCheck,
  Stamp,
  Store,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import { generateInviteCode, loadState, saveState } from "@/lib/store";
import { hydrateStateFromSupabase } from "@/lib/supabase/sync";
import { SiteFooter } from "@/components/SiteFooter";
import { getBusinessEntitlements, PLAN_LIMITS } from "@/lib/entitlements";
import {
  Business,
  FeatureOverrides,
  InviteCode,
  PlanTier,
  StamplyState,
} from "@/lib/types";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

const FEATURE_TOGGLES: { key: keyof FeatureOverrides; label: string; minPlan: string }[] = [
  { key: "pointsAndCoupons", label: "Points & Coupons", minPlan: "Starter" },
  { key: "winBackAndUplift", label: "Win-Back & 10% Uplift", minPlan: "Growth" },
  { key: "geopush", label: "Geopush Lock-Screen", minPlan: "Growth" },
  { key: "sharedCard", label: "Preston Shared Card", minPlan: "Growth" },
  { key: "prepaidCards", label: "Prepaid & Gift Cards", minPlan: "Pro" },
  { key: "accountantCsv", label: "Accountant Liability CSV", minPlan: "Pro" },
  { key: "posAndApi", label: "POS & API Webhooks", minPlan: "Pro" },
];

export default function SuperAdminPage() {
  const [state, setState] = useState<StamplyState | null>(null);
  const [tab, setTab] = useState<"businesses" | "invites">("businesses");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedBizId, setExpandedBizId] = useState<string | null>(null);
  const [testingPay, setTestingPay] = useState(false);
  const [payNotice, setPayNotice] = useState<string | null>(null);

  const [showNewBiz, setShowNewBiz] = useState(false);
  const [bizName, setBizName] = useState("");
  const [bizCategory, setBizCategory] = useState("Café");
  const [bizReward, setBizReward] = useState("One free coffee on the house");
  const [bizStamps, setBizStamps] = useState(8);
  const [bizPlan, setBizPlan] = useState<PlanTier>("growth");

  const [invPrefix, setInvPrefix] = useState("CAFE");
  const [invNote, setInvNote] = useState("");
  const [invMaxUses, setInvMaxUses] = useState(1);
  const [invBizId, setInvBizId] = useState<string>("");

  useEffect(() => {
    const loaded = loadState();
    setState(loaded);
    hydrateStateFromSupabase(loaded).then((hydrated) => setState(hydrated));
    const params = new URLSearchParams(window.location.search);
    if (params.get("test_payment") === "success") {
      setPayNotice("£1.00 Live Dodo Payment succeeded! Check Dodo Dashboard & Supabase billing_events.");
    }
  }, []);

  const handleRunLive1PoundTest = async () => {
    setTestingPay(true);
    setPayNotice(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: "live_test_1gbp",
          businessSlug: "amber-roast",
          customerEmail: "gunjeetbawa31@gmail.com",
          customerName: "Gunjeet Bawa (Live £1 Test)",
        }),
      });
      const data = await res.json();
      if (data.ok && data.checkout_url) {
        window.location.href = data.checkout_url;
        return;
      }
      setPayNotice(data.message || data.error || "Could not start £1 test checkout.");
    } catch {
      setPayNotice("Network error starting £1 live payment test.");
    } finally {
      setTestingPay(false);
    }
  };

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

  const syncBusinessPlanToSupabase = async (biz: Business) => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    if (!supabase) return;
    await supabase
      .from("businesses")
      .update({
        plan: biz.plan,
        status: biz.status,
        feature_overrides: biz.featureOverrides || {},
        founder_rate_locked: Boolean(biz.founderRateLocked),
      })
      .eq("slug", biz.slug);
  };

  const handleCreateBusiness = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bizName.trim()) return;
    const newBiz: Business = {
      id: `biz-${Date.now()}`,
      name: bizName.trim(),
      slug: bizName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      category: bizCategory,
      brandColor: "#17181B",
      accentColor: "#D9432F",
      logoEmoji: "",
      rewardTitle: bizReward || "Free item",
      stampsRequired: Number(bizStamps) || 8,
      activePasses: 0,
      totalStamps: 0,
      status: "pilot",
      plan: bizPlan,
      cardType: "stamp",
      messagesUsed: 0,
      locations: ["Main Counter"],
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
      const updated = { ...b, status: nextStatus };
      syncBusinessPlanToSupabase(updated);
      return updated;
    });
    updateState({ ...state, businesses: next });
  };

  const handleChangePlan = (id: string, plan: PlanTier) => {
    const next = state.businesses.map((b) => {
      if (b.id !== id) return b;
      const updated: Business = { ...b, plan, featureOverrides: {} };
      syncBusinessPlanToSupabase(updated);
      return updated;
    });
    updateState({ ...state, businesses: next });
  };

  const handleToggleFounderRate = (id: string) => {
    const next = state.businesses.map((b) => {
      if (b.id !== id) return b;
      const updated: Business = { ...b, founderRateLocked: !b.founderRateLocked };
      syncBusinessPlanToSupabase(updated);
      return updated;
    });
    updateState({ ...state, businesses: next });
  };

  const handleToggleFeatureOverride = (
    id: string,
    key: keyof FeatureOverrides,
    currentEffective: boolean
  ) => {
    const next = state.businesses.map((b) => {
      if (b.id !== id) return b;
      const updated: Business = {
        ...b,
        featureOverrides: {
          ...(b.featureOverrides || {}),
          [key]: !currentEffective,
        },
      };
      syncBusinessPlanToSupabase(updated);
      return updated;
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
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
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

      <main className="max-w-7xl mx-auto w-full px-6 py-10 flex-1">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-4xl font-medium tracking-tight">
              Super Admin Console
            </h1>
            <p className="text-sm text-[var(--ink-muted)] mt-1">
              Manage shop profiles, assign pricing plans, override feature entitlements, and issue invite codes.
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

        {/* Super Admin Live £1 Dodo Payment Smoke Test */}
        <div className="mb-8 p-5 bg-[var(--ink)] text-[var(--chalk)] border-2 border-[var(--ink)] shadow-[6px_6px_0px_#D9432F] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent)] font-semibold">
              Dodo Payments Live Verification · Super Admin Only
            </p>
            <p className="text-sm font-medium mt-1">
              Test a real <strong className="text-white">£1.00 GBP</strong> one-time payment end-to-end in live mode to verify checkout, redirect, and webhook delivery.
            </p>
            {payNotice && (
              <p className="mt-2 font-mono text-xs text-[var(--success)] bg-white/10 px-3 py-1.5 inline-block">
                {payNotice}
              </p>
            )}
          </div>
          <button
            type="button"
            disabled={testingPay}
            onClick={handleRunLive1PoundTest}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-xs font-mono uppercase tracking-wider shrink-0 cursor-pointer disabled:opacity-50"
          >
            <CreditCard className="w-4 h-4" />
            {testingPay ? "Opening Dodo…" : "Run £1.00 Live Test"}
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
            Shops &amp; Plan Entitlements ({state.businesses.length})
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
                className="bg-[var(--surface)] border-2 border-[var(--ink)] p-6 grid sm:grid-cols-2 lg:grid-cols-5 gap-4 shadow-[6px_6px_0px_#DDD6C8]"
              >
                <div className="sm:col-span-2 lg:col-span-5 flex items-center justify-between">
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
                    Assigned Plan
                  </label>
                  <select
                    value={bizPlan}
                    onChange={(e) => setBizPlan(e.target.value as PlanTier)}
                    className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  >
                    <option value="free">Free (£0/mo)</option>
                    <option value="starter">Starter (£15/mo)</option>
                    <option value="growth">Growth (£29/mo)</option>
                    <option value="pro">Pro (£59/mo)</option>
                  </select>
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
                <div className="sm:col-span-2 lg:col-span-5 flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium cursor-pointer"
                  >
                    Create shop profile
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-4">
              {state.businesses.map((biz) => {
                const ent = getBusinessEntitlements(biz);
                const isExpanded = expandedBizId === biz.id;
                return (
                  <div
                    key={biz.id}
                    className="bg-[var(--surface)] border-2 border-[var(--ink)] p-5 shadow-[5px_5px_0px_#DDD6C8]"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="font-display text-2xl font-medium">{biz.name}</h3>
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
                          {biz.founderRateLocked && (
                            <span className="px-2 py-0.5 bg-[var(--ink)] text-[var(--chalk)] font-mono text-[10px] uppercase">
                              Founder £19/mo
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[var(--ink-muted)] mt-1">
                          {biz.category} · Reward: {biz.rewardTitle} ({biz.stampsRequired} stamps) ·{" "}
                          <span className="font-mono">/join/{biz.slug}</span>
                        </p>
                      </div>

                      {/* Quick Plan Selector & Actions */}
                      <div className="flex flex-wrap items-center gap-2.5">
                        <div className="inline-flex border border-[var(--ink)] bg-[var(--paper)] p-0.5">
                          {(["free", "starter", "growth", "pro"] as PlanTier[]).map((tier) => (
                            <button
                              key={tier}
                              type="button"
                              onClick={() => handleChangePlan(biz.id, tier)}
                              className={`px-2.5 py-1 font-mono text-[10px] uppercase transition-colors cursor-pointer ${
                                (biz.plan || "free") === tier
                                  ? "bg-[var(--ink)] text-[var(--chalk)] font-semibold"
                                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                              }`}
                            >
                              {tier}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => setExpandedBizId(isExpanded ? null : biz.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[var(--rule)] hover:border-[var(--ink)] bg-[var(--paper)] text-xs font-medium cursor-pointer"
                        >
                          <Settings2 className="w-3.5 h-3.5" />
                          {isExpanded ? "Hide Features" : "Plan & Features"}
                        </button>

                        <Link
                          href={`/dashboard?biz=${biz.id}`}
                          className="px-3 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-xs font-medium"
                        >
                          Open Dashboard →
                        </Link>
                      </div>
                    </div>

                    {/* Limits Summary Strip */}
                    <div className="mt-4 pt-3 border-t border-[var(--rule)] flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                      <span>
                        Plan: <strong className="text-[var(--ink)]">{PLAN_LIMITS[biz.plan || "free"].label}</strong>
                      </span>
                      <span>
                        Members:{" "}
                        <strong className="text-[var(--ink)]">
                          {biz.activePasses}/{ent.maxMembers ?? "∞"}
                        </strong>
                      </span>
                      <span>
                        Messages:{" "}
                        <strong className="text-[var(--ink)]">
                          {biz.messagesUsed ?? 0}/{ent.maxMessagesPerMonth}
                        </strong>
                      </span>
                      <span>
                        Staff limit: <strong className="text-[var(--ink)]">{ent.maxStaff}</strong>
                      </span>
                      <span>
                        Geopush pins: <strong className="text-[var(--ink)]">{ent.maxGeopushPoints}</strong>
                      </span>
                      <span>
                        Locations: <strong className="text-[var(--ink)]">{ent.maxLocations}</strong>
                      </span>
                    </div>

                    {/* Expanded Feature Override Controls */}
                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t-2 border-dashed border-[var(--rule)] space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink)] font-semibold">
                            Per-Shop Feature Overrides (Super Admin)
                          </p>
                          <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(biz.founderRateLocked)}
                              onChange={() => handleToggleFounderRate(biz.id)}
                              className="accent-[#D9432F]"
                            />
                            <span>Lock Preston Founder Rate (£19/mo for 12 months)</span>
                          </label>
                        </div>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                          {FEATURE_TOGGLES.map((item) => {
                            const enabled = Boolean(ent[item.key]);
                            const isOverridden =
                              biz.featureOverrides &&
                              biz.featureOverrides[item.key] !== undefined;
                            return (
                              <button
                                key={item.key}
                                type="button"
                                onClick={() =>
                                  handleToggleFeatureOverride(biz.id, item.key, enabled)
                                }
                                className={`p-3 border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                  enabled
                                    ? "bg-[var(--paper)] border-[var(--success)]"
                                    : "bg-[var(--paper)]/50 border-[var(--rule)] opacity-75"
                                }`}
                              >
                                <div>
                                  <p className="text-xs font-medium text-[var(--ink)]">
                                    {item.label}
                                  </p>
                                  <p className="font-mono text-[10px] text-[var(--ink-muted)]">
                                    {isOverridden ? "Admin override" : `Default: ${item.minPlan}+`}
                                  </p>
                                </div>
                                <span
                                  className={`px-2 py-0.5 font-mono text-[10px] uppercase font-semibold ${
                                    enabled
                                      ? "bg-[var(--success)] text-[var(--chalk)]"
                                      : "bg-[var(--rule)] text-[var(--ink-muted)]"
                                  }`}
                                >
                                  {enabled ? "ON" : "OFF"}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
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
