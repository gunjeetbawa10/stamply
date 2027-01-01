"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Plus,
  PoundSterling,
  RefreshCw,
  Send,
  Settings2,
  ShieldCheck,
  Trash2,
  TrendingUp,
  Users,
} from "lucide-react";
import { generateInviteCode, loadState, saveState } from "@/lib/store";
import { hydrateStateFromSupabase } from "@/lib/supabase/sync";
import { SiteFooter } from "@/components/SiteFooter";
import { getBusinessEntitlements, PLAN_LIMITS } from "@/lib/entitlements";
import { CURRENCIES, CurrencyCode, useCurrency } from "@/lib/currency";
import {
  Business,
  FeatureOverrides,
  InviteCode,
  PlanTier,
  StamplyState,
} from "@/lib/types";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

const STEP_NAMES: Record<number, string> = {
  1: "Step 1: Card Design",
  2: "Step 2: Business Type",
  3: "Step 3: Business Name",
  4: "Step 4: Style, Logo & Photos",
  5: "Step 5: Owner Contact Details",
  6: "Step 6: Launch Timeline",
};

const FEATURE_TOGGLES: { key: keyof FeatureOverrides; label: string; minPlan: string }[] = [
  { key: "pointsAndCoupons", label: "Points & Coupons", minPlan: "Starter" },
  { key: "winBackAndUplift", label: "Win-Back & 10% Uplift", minPlan: "Growth" },
  { key: "geopush", label: "Geopush Lock-Screen", minPlan: "Growth" },
  { key: "sharedCard", label: "Preston Shared Card", minPlan: "Growth" },
  { key: "prepaidCards", label: "Prepaid & Gift Cards", minPlan: "Pro" },
  { key: "accountantCsv", label: "Accountant Liability CSV", minPlan: "Pro" },
  { key: "posAndApi", label: "POS & API Webhooks", minPlan: "Pro" },
];

interface AdminMetrics {
  source: string;
  totalRevenueGbp: number;
  mrrGbp: number;
  recurringCount: number;
  newPayments7d: number;
  recentPayments: {
    id: string;
    status: string;
    amountGbp: number;
    currency: string;
    customerName: string;
    customerEmail: string;
    plan: string;
    businessSlug: string;
    createdAt: string;
    invoiceUrl: string | null;
  }[];
}

export default function SuperAdminPage() {
  const { currency, setCurrency, formatAmount, formatWhole } = useCurrency();
  const [state, setState] = useState<StamplyState | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAdminAuthed, setIsAdminAuthed] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [passcodeEnabled, setPasscodeEnabled] = useState(false);
  const [loginEmail, setLoginEmail] = useState("gunjeetbawa31@gmail.com");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginPasscode, setLoginPasscode] = useState("");
  const [loginMode, setLoginMode] = useState<"account" | "passcode">("account");
  const [loginErr, setLoginErr] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<"businesses" | "onboarding" | "revenue" | "invites">("businesses");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedBizId, setExpandedBizId] = useState<string | null>(null);

  // Live Dodo revenue metrics
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [loadingMetrics, setLoadingMetrics] = useState(false);

  // One-click Send Payment Link state
  const [payLinkBizId, setPayLinkBizId] = useState<string | null>(null);
  const [payLinkPlan, setPayLinkPlan] = useState<"starter" | "growth" | "pro">("growth");
  const [payLinkCycle, setPayLinkCycle] = useState<"monthly" | "annual">("monthly");
  const [payLinkFounder, setPayLinkFounder] = useState(false);
  const [generatingLink, setGeneratingLink] = useState(false);
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [payLinkError, setPayLinkError] = useState<string | null>(null);

  // New Business Form
  const [showNewBiz, setShowNewBiz] = useState(false);
  const [bizName, setBizName] = useState("");
  const [bizCategory, setBizCategory] = useState("Café");
  const [bizReward, setBizReward] = useState("One free coffee on the house");
  const [bizStamps, setBizStamps] = useState(8);
  const [bizPlan, setBizPlan] = useState<PlanTier>("growth");

  // Invite Code Form
  const [invPrefix, setInvPrefix] = useState("CAFE");
  const [invNote, setInvNote] = useState("");
  const [invMaxUses, setInvMaxUses] = useState(1);
  const [invBizId, setInvBizId] = useState<string>("");

  const fetchMetrics = async () => {
    setLoadingMetrics(true);
    try {
      const res = await fetch("/api/admin/metrics");
      if (res.ok) {
        const data = await res.json();
        if (data.ok) setMetrics(data);
      }
    } catch {
      // ignore offline
    } finally {
      setLoadingMetrics(false);
    }
  };

  useEffect(() => {
    async function checkAdmin() {
      try {
        const res = await fetch("/api/admin/auth", { cache: "no-store" });
        const data = await res.json();
        setPasscodeEnabled(Boolean(data.passcodeEnabled));
        if (data.authenticated) {
          setIsAdminAuthed(true);
          setAdminEmail(data.email || null);
          const loaded = loadState();
          setState(loaded);
          hydrateStateFromSupabase(loaded).then((hydrated) => setState(hydrated));
          fetchMetrics();
        }
      } finally {
        setAuthChecked(true);
      }
    }
    checkAdmin();
  }, []);

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErr("");
    setLoggingIn(true);
    try {
      const payload =
        loginMode === "passcode"
          ? { passcode: loginPasscode }
          : { email: loginEmail, password: loginPassword };
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setLoginErr(data.error || "Sign-in failed.");
        return;
      }
      setIsAdminAuthed(true);
      setAdminEmail(data.email || null);
      const loaded = loadState();
      setState(loaded);
      hydrateStateFromSupabase(loaded).then((hydrated) => setState(hydrated));
      fetchMetrics();
    } catch {
      setLoginErr("Network error while signing in.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleAdminSignOut = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setIsAdminAuthed(false);
    setAdminEmail(null);
    setMetrics(null);
    setLoginPassword("");
    setLoginPasscode("");
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex items-center justify-center">
        <p className="font-mono text-xs text-[var(--ink-muted)]">
          Verifying Super Admin session…
        </p>
      </div>
    );
  }

  if (!isAdminAuthed) {
    return (
      <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
        <header className="border-b border-[var(--rule)] bg-[var(--paper)]">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <Link href="/" className="font-display text-2xl font-semibold">
              Stamply
            </Link>
            <Link
              href="/login"
              className="font-mono text-xs text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              Shop Owner Login →
            </Link>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-md bg-[var(--surface)] border-2 border-[var(--ink)] p-8 shadow-[8px_8px_0px_#DDD6C8]">
            <div className="flex items-center gap-2.5 mb-2">
              <Lock className="w-5 h-5 text-[var(--accent)]" strokeWidth={1.75} />
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
                Protected Console
              </p>
            </div>
            <h1 className="font-display text-3xl font-medium">Super Admin Sign In</h1>
            <p className="text-sm text-[var(--ink-muted)] mt-1">
              Founder access only. Sign in with your verified Supabase Super Admin account
              {passcodeEnabled ? " or Founder Passcode." : "."}
            </p>

            {passcodeEnabled && (
              <div className="mt-5 grid grid-cols-2 border border-[var(--rule)] bg-[var(--paper)] p-0.5 text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setLoginMode("account")}
                  className={`py-2 cursor-pointer ${
                    loginMode === "account"
                      ? "bg-[var(--ink)] text-[var(--chalk)]"
                      : "text-[var(--ink-muted)]"
                  }`}
                >
                  Supabase Account
                </button>
                <button
                  type="button"
                  onClick={() => setLoginMode("passcode")}
                  className={`py-2 cursor-pointer ${
                    loginMode === "passcode"
                      ? "bg-[var(--ink)] text-[var(--chalk)]"
                      : "text-[var(--ink-muted)]"
                  }`}
                >
                  Founder Passcode
                </button>
              </div>
            )}

            <form onSubmit={handleAdminSignIn} className="mt-6 space-y-4">
              {loginMode === "passcode" ? (
                <div>
                  <label className="block text-xs font-medium mb-1.5">
                    Founder Passcode
                  </label>
                  <input
                    type="password"
                    required
                    value={loginPasscode}
                    onChange={(e) => setLoginPasscode(e.target.value)}
                    placeholder="Enter SUPER_ADMIN_PASSCODE"
                    className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--rule)] text-sm focus:outline-none focus:border-[var(--ink)]"
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-medium mb-1.5">
                      Founder Email
                    </label>
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--rule)] text-sm focus:outline-none focus:border-[var(--ink)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--rule)] text-sm focus:outline-none focus:border-[var(--ink)]"
                    />
                  </div>
                </>
              )}

              {loginErr && (
                <p className="text-xs text-[var(--accent)] border border-[var(--accent)] px-3 py-2">
                  {loginErr}
                </p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium cursor-pointer disabled:opacity-50"
              >
                {loggingIn ? "Verifying…" : "Unlock Super Admin"}
              </button>
            </form>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (!state) return null;

  // Derived analytics across shops
  const completedCount = state.businesses.filter(
    (b) => b.onboardingCompleted || b.status === "active"
  ).length;
  const incompleteShops = state.businesses.filter(
    (b) => !(b.onboardingCompleted || b.status === "active")
  );
  const paidShopsMrr = state.businesses
    .filter((b) => b.status === "active" && b.plan !== "free")
    .reduce(
      (sum, b) =>
        sum + (b.founderRateLocked && b.plan === "growth" ? 19 : PLAN_LIMITS[b.plan || "free"].monthlyPrice),
      0
    );

  const liveMrr = metrics && metrics.mrrGbp > 0 ? metrics.mrrGbp : paidShopsMrr;
  const liveRecurring =
    metrics && metrics.recurringCount > 0
      ? metrics.recurringCount
      : state.businesses.filter((b) => b.status === "active" && b.plan !== "free").length;
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const newShops7d = state.businesses.filter(
    (b) => new Date(b.createdAt).getTime() >= sevenDaysAgo
  ).length;

  const updateState = (next: StamplyState) => {
    setState(next);
    saveState(next);
  };

  const syncBusinessToSupabase = async (biz: Business) => {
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

  const handleGeneratePaymentLink = async (biz: Business) => {
    setGeneratingLink(true);
    setPayLinkError(null);
    setGeneratedUrl(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: payLinkPlan,
          billingCycle: payLinkCycle,
          billingCurrency: currency,
          founderOffer: payLinkFounder && payLinkPlan === "growth",
          businessId: biz.id,
          businessSlug: biz.slug,
          customerEmail: biz.ownerEmail || undefined,
          customerName: biz.ownerName || biz.name,
        }),
      });
      const data = await res.json();
      if (data.ok && data.checkout_url) {
        setGeneratedUrl(data.checkout_url);
        navigator.clipboard.writeText(data.checkout_url).catch(() => {});
        return;
      }
      setPayLinkError(data.message || data.error || "Could not create Dodo payment link.");
    } catch {
      setPayLinkError("Network error generating payment link.");
    } finally {
      setGeneratingLink(false);
    }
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
      onboardingStep: 6,
      onboardingCompleted: true,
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
      syncBusinessToSupabase(updated);
      return updated;
    });
    updateState({ ...state, businesses: next });
  };

  const handleChangePlan = (id: string, plan: PlanTier) => {
    const next = state.businesses.map((b) => {
      if (b.id !== id) return b;
      const updated: Business = { ...b, plan, featureOverrides: {} };
      syncBusinessToSupabase(updated);
      return updated;
    });
    updateState({ ...state, businesses: next });
  };

  const handleToggleFounderRate = (id: string) => {
    const next = state.businesses.map((b) => {
      if (b.id !== id) return b;
      const updated: Business = { ...b, founderRateLocked: !b.founderRateLocked };
      syncBusinessToSupabase(updated);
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
      syncBusinessToSupabase(updated);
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

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const activePayBiz = state.businesses.find((b) => b.id === payLinkBizId) || null;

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

          <div className="flex items-center gap-2.5 text-xs font-medium">
            <select
              aria-label="Currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="bg-[var(--surface)] border border-[var(--rule)] px-2.5 py-2 font-mono text-[11px] cursor-pointer"
            >
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                <option key={code} value={code}>
                  {CURRENCIES[code].shortLabel}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={fetchMetrics}
              className="inline-flex items-center gap-1 px-3 py-2 border border-[var(--rule)] bg-[var(--surface)] hover:border-[var(--ink)] cursor-pointer"
              title="Refresh live Dodo revenue"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingMetrics ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh Live</span>
            </button>
            <Link
              href="/dashboard"
              className="px-3.5 py-2 border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)]"
            >
              Owner View
            </Link>
            <button
              type="button"
              onClick={handleAdminSignOut}
              className="inline-flex items-center gap-1 px-3 py-2 border border-[var(--ink)] bg-[var(--ink)] text-[var(--chalk)] hover:bg-[var(--accent)] hover:border-[var(--accent)] cursor-pointer transition-colors"
              title={adminEmail ? `Signed in as ${adminEmail}` : "Sign out"}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lock</span>
            </button>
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
              Live Dodo revenue, recurring vs new customers, 1-click payment links, and onboarding drop-off tracking.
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

        {/* REVENUE & GROWTH ANALYTICS KPI BAR */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 border-2 border-[var(--ink)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule)] bg-[var(--surface)] shadow-[6px_6px_0px_#DDD6C8] mb-8">
          <div className="p-5">
            <div className="flex items-center justify-between text-[var(--ink-muted)] mb-2">
              <span className="font-mono text-[10px] uppercase tracking-wider">
                Total Earned (Dodo Live)
              </span>
              <PoundSterling className="w-4 h-4 text-[var(--success)]" strokeWidth={1.75} />
            </div>
            <p className="font-mono text-3xl font-semibold tabular-nums text-[var(--success)]">
              {formatAmount(metrics?.totalRevenueGbp ?? 0, 2)}
            </p>
            <p className="font-mono text-[10px] text-[var(--ink-muted)] mt-1">
              {metrics?.newPayments7d ?? 0} paid transactions in last 7d
            </p>
          </div>

          <div className="p-5">
            <div className="flex items-center justify-between text-[var(--ink-muted)] mb-2">
              <span className="font-mono text-[10px] uppercase tracking-wider">
                Monthly Recurring (MRR)
              </span>
              <TrendingUp className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.75} />
            </div>
            <p className="font-mono text-3xl font-semibold tabular-nums text-[var(--ink)]">
              {formatWhole(liveMrr)}
              <span className="text-xs font-normal text-[var(--ink-muted)]">/mo</span>
            </p>
            <p className="font-mono text-[10px] text-[var(--ink-muted)] mt-1">
              {liveRecurring} recurring · {newShops7d} new shops (7d)
            </p>
          </div>

          <div className="p-5">
            <div className="flex items-center justify-between text-[var(--ink-muted)] mb-2">
              <span className="font-mono text-[10px] uppercase tracking-wider">
                Completed &amp; Active
              </span>
              <CheckCircle2 className="w-4 h-4 text-[var(--success)]" strokeWidth={1.75} />
            </div>
            <p className="font-mono text-3xl font-semibold tabular-nums text-[var(--ink)]">
              {completedCount}
              <span className="text-sm text-[var(--ink-muted)]">/{state.businesses.length}</span>
            </p>
            <p className="font-mono text-[10px] text-[var(--ink-muted)] mt-1">
              Finished full 6-step onboarding
            </p>
          </div>

          <div className="p-5">
            <div className="flex items-center justify-between text-[var(--ink-muted)] mb-2">
              <span className="font-mono text-[10px] uppercase tracking-wider">
                Incomplete / Dropped Off
              </span>
              <AlertCircle className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.75} />
            </div>
            <p className="font-mono text-3xl font-semibold tabular-nums text-[var(--accent)]">
              {incompleteShops.length}
            </p>
            <p className="font-mono text-[10px] text-[var(--ink-muted)] mt-1">
              See exact stop step in Onboarding tab
            </p>
          </div>
        </div>

        {/* ONE-CLICK SEND PAYMENT LINK PANEL (When triggered for a shop) */}
        {activePayBiz && (
          <div className="mb-8 p-6 bg-[var(--ink)] text-[var(--chalk)] border-2 border-[var(--ink)] shadow-[8px_8px_0px_#D9432F] space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent)] font-semibold">
                  1-Click Dodo Payment Link Generator
                </p>
                <h2 className="font-display text-2xl font-medium mt-0.5">
                  Send checkout link to {activePayBiz.name}
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {activePayBiz.ownerName ? `${activePayBiz.ownerName} · ` : ""}
                  {activePayBiz.ownerEmail || "No email on file yet"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPayLinkBizId(null);
                  setGeneratedUrl(null);
                  setPayLinkError(null);
                }}
                className="font-mono text-xs text-zinc-400 hover:text-white cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <div className="grid sm:grid-cols-4 gap-3 items-end">
              <div>
                <label className="block font-mono text-[10px] uppercase text-zinc-400 mb-1">
                  Plan
                </label>
                <select
                  value={payLinkPlan}
                  onChange={(e) => setPayLinkPlan(e.target.value as "starter" | "growth" | "pro")}
                  className="w-full px-3 py-2 bg-[#1D1F24] border border-white/20 text-sm text-white"
                >
                  <option value="starter">Starter ({formatWhole(15)}/mo)</option>
                  <option value="growth">Growth ({formatWhole(29)}/mo)</option>
                  <option value="pro">Pro ({formatWhole(59)}/mo)</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-zinc-400 mb-1">
                  Billing Cycle
                </label>
                <select
                  value={payLinkCycle}
                  onChange={(e) => setPayLinkCycle(e.target.value as "monthly" | "annual")}
                  className="w-full px-3 py-2 bg-[#1D1F24] border border-white/20 text-sm text-white"
                >
                  <option value="monthly">Monthly</option>
                  <option value="annual">Annual (2 months free)</option>
                </select>
              </div>

              <label className="flex items-center gap-2 text-xs text-zinc-300 pb-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={payLinkPlan !== "growth"}
                  checked={payLinkFounder && payLinkPlan === "growth"}
                  onChange={(e) => setPayLinkFounder(e.target.checked)}
                  className="accent-[#D9432F]"
                />
                <span>Founder £19/mo rate</span>
              </label>

              <button
                type="button"
                disabled={generatingLink}
                onClick={() => handleGeneratePaymentLink(activePayBiz)}
                className="w-full py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-mono uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                {generatingLink ? "Creating…" : "Create Payment Link"}
              </button>
            </div>

            {payLinkError && (
              <p className="font-mono text-xs text-rose-300 bg-rose-500/15 border border-rose-500/30 px-3 py-2">
                {payLinkError}
              </p>
            )}

            {generatedUrl && (
              <div className="p-4 bg-[#1D1F24] border border-[var(--success)] space-y-3">
                <p className="font-mono text-[11px] text-[var(--success)] flex items-center gap-1.5">
                  <Check className="w-4 h-4" /> Live Dodo Checkout link created &amp; copied to clipboard!
                </p>
                <p className="font-mono text-xs text-zinc-200 break-all bg-black/40 p-2.5">
                  {generatedUrl}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(generatedUrl, "generated-pay-link")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white text-[var(--ink)] text-xs font-medium cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedId === "generated-pay-link" ? "Copied!" : "Copy Link"}
                  </button>
                  <a
                    href={`mailto:${activePayBiz.ownerEmail || ""}?subject=${encodeURIComponent(
                      `Your Stamply ${payLinkPlan.toUpperCase()} link for ${activePayBiz.name}`
                    )}&body=${encodeURIComponent(
                      `Hi ${activePayBiz.ownerName || "there"},\n\nHere is your secure Stamply payment link (14-day free trial included):\n${generatedUrl}\n\nBest,\nGunjeet — Stamply`
                    )}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-white/25 text-white hover:bg-white/10 text-xs font-medium"
                  >
                    <Mail className="w-3.5 h-3.5" /> Send by Email
                  </a>
                  <a
                    href={`https://wa.me/${(activePayBiz.ownerMobile || "").replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                      `Hi ${activePayBiz.ownerName || "there"}! Here is your Stamply checkout link for ${activePayBiz.name}: ${generatedUrl}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[var(--success)] text-white text-xs font-medium"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Send on WhatsApp
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-6 border-b border-[var(--rule)] pb-3">
          {[
            { id: "businesses" as const, label: `Shops & Payment Links (${state.businesses.length})` },
            { id: "onboarding" as const, label: `Onboarding Funnel (${incompleteShops.length} incomplete)` },
            { id: "revenue" as const, label: `Live Payments (${metrics?.recentPayments.length ?? 0})` },
            { id: "invites" as const, label: `Invite Codes (${state.inviteCodes.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 text-sm font-medium cursor-pointer ${
                tab === t.id
                  ? "bg-[var(--ink)] text-[var(--chalk)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: SHOPS, PLANS & 1-CLICK PAYMENT LINKS */}
        {tab === "businesses" && (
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
                    className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] text-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[var(--ink-muted)] mb-1">
                    Sector
                  </label>
                  <input
                    value={bizCategory}
                    onChange={(e) => setBizCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] text-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[var(--ink-muted)] mb-1">
                    Assigned Plan
                  </label>
                  <select
                    value={bizPlan}
                    onChange={(e) => setBizPlan(e.target.value as PlanTier)}
                    className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] text-sm"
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
                    className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] text-sm"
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
                    className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] text-sm font-mono"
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
                const isComplete = biz.onboardingCompleted || biz.status === "active";
                const stepNum = biz.onboardingStep ?? (isComplete ? 6 : 3);
                return (
                  <div
                    key={biz.id}
                    className="bg-[var(--surface)] border-2 border-[var(--ink)] p-5 shadow-[5px_5px_0px_#DDD6C8]"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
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
                          {isComplete ? (
                            <span className="px-2 py-0.5 bg-[var(--success)]/15 text-[var(--success)] font-mono text-[10px] uppercase">
                              Onboarded
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-[var(--accent)]/15 text-[var(--accent)] font-mono text-[10px] uppercase">
                              Stopped: {STEP_NAMES[stepNum] || `Step ${stepNum}`}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[var(--ink-muted)] mt-1">
                          {biz.category} · {biz.ownerName || "Owner"} ({biz.ownerEmail || "no email"}) ·{" "}
                          <span className="font-mono">/join/{biz.slug}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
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
                          onClick={() => {
                            setPayLinkBizId(biz.id);
                            setPayLinkPlan(
                              biz.plan === "starter" || biz.plan === "pro" ? biz.plan : "growth"
                            );
                            setGeneratedUrl(null);
                            setPayLinkError(null);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-xs font-medium cursor-pointer"
                        >
                          <CreditCard className="w-3.5 h-3.5" /> Send Payment Link
                        </button>

                        <button
                          type="button"
                          onClick={() => setExpandedBizId(isExpanded ? null : biz.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[var(--rule)] hover:border-[var(--ink)] bg-[var(--paper)] text-xs font-medium cursor-pointer"
                        >
                          <Settings2 className="w-3.5 h-3.5" /> Features
                        </button>

                        <Link
                          href={`/dashboard?biz=${biz.id}`}
                          className="px-3 py-1.5 border border-[var(--ink)] text-xs font-medium hover:bg-[var(--ink)] hover:text-[var(--chalk)] transition-colors"
                        >
                          Dashboard →
                        </Link>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[var(--rule)] flex flex-wrap items-center gap-x-6 gap-y-1.5 font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                      <span>Plan: <strong className="text-[var(--ink)]">{PLAN_LIMITS[biz.plan || "free"].label}</strong></span>
                      <span>Members: <strong className="text-[var(--ink)]">{biz.activePasses}/{ent.maxMembers ?? "∞"}</strong></span>
                      <span>Messages: <strong className="text-[var(--ink)]">{biz.messagesUsed ?? 0}/{ent.maxMessagesPerMonth}</strong></span>
                      <span>Staff: <strong className="text-[var(--ink)]">{ent.maxStaff}</strong></span>
                      <span>Geopush: <strong className="text-[var(--ink)]">{ent.maxGeopushPoints}</strong></span>
                    </div>

                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t-2 border-dashed border-[var(--rule)] space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="font-mono text-[11px] uppercase tracking-wider font-semibold">
                            Per-Shop Feature Overrides
                          </p>
                          <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(biz.founderRateLocked)}
                              onChange={() => handleToggleFounderRate(biz.id)}
                              className="accent-[#D9432F]"
                            />
                            <span>Lock Preston Founder Rate (£19/mo)</span>
                          </label>
                        </div>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                          {FEATURE_TOGGLES.map((item) => {
                            const enabled = Boolean(ent[item.key]);
                            return (
                              <button
                                key={item.key}
                                type="button"
                                onClick={() => handleToggleFeatureOverride(biz.id, item.key, enabled)}
                                className={`p-3 border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                  enabled
                                    ? "bg-[var(--paper)] border-[var(--success)]"
                                    : "bg-[var(--paper)]/50 border-[var(--rule)] opacity-75"
                                }`}
                              >
                                <div>
                                  <p className="text-xs font-medium">{item.label}</p>
                                  <p className="font-mono text-[10px] text-[var(--ink-muted)]">
                                    Default: {item.minPlan}+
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
        )}

        {/* TAB 2: ONBOARDING FUNNEL & EXACT STOP-STEP TRACKER */}
        {tab === "onboarding" && (
          <div className="space-y-6">
            {/* Step Distribution Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 border-2 border-[var(--ink)] bg-[var(--surface)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule)]">
              {[1, 2, 3, 4, 5, 6].map((stepNum) => {
                const stuckHere = state.businesses.filter(
                  (b) => !(b.onboardingCompleted || b.status === "active") && (b.onboardingStep ?? 1) === stepNum
                ).length;
                return (
                  <div key={stepNum} className="p-4">
                    <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                      Stopped Step {stepNum}
                    </p>
                    <p className={`font-mono text-2xl font-semibold mt-1 tabular-nums ${stuckHere > 0 ? "text-[var(--accent)]" : "text-[var(--ink-muted)]"}`}>
                      {stuckHere}
                    </p>
                  </div>
                );
              })}
              <div className="p-4 bg-[var(--paper)]">
                <p className="font-mono text-[10px] uppercase text-[var(--success)] font-semibold">
                  Completed
                </p>
                <p className="font-mono text-2xl font-semibold mt-1 tabular-nums text-[var(--success)]">
                  {completedCount}
                </p>
              </div>
            </div>

            {/* Detailed Funnel Table */}
            <div className="bg-[var(--surface)] border-2 border-[var(--ink)] overflow-x-auto">
              <table className="w-full text-left text-sm min-w-[700px]">
                <thead className="border-b-2 border-[var(--ink)] font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)] bg-[var(--paper)]">
                  <tr>
                    <th className="px-5 py-3.5">Shop &amp; Contact</th>
                    <th className="px-5 py-3.5">Onboarding Status</th>
                    <th className="px-5 py-3.5">Stopped At</th>
                    <th className="px-5 py-3.5">Progress</th>
                    <th className="px-5 py-3.5 text-right">Follow-Up Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--rule)]">
                  {state.businesses.map((biz) => {
                    const isComplete = biz.onboardingCompleted || biz.status === "active";
                    const currentStep = isComplete ? 6 : biz.onboardingStep ?? 3;
                    const pct = Math.round((currentStep / 6) * 100);
                    return (
                      <tr key={biz.id} className="hover:bg-[var(--paper)]/70">
                        <td className="px-5 py-4">
                          <p className="font-medium text-[var(--ink)]">{biz.name}</p>
                          <p className="text-xs text-[var(--ink-muted)]">
                            {biz.ownerName || "Prospect"} · {biz.ownerEmail || "no email yet"}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          {isComplete ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--success)] text-[var(--chalk)] font-mono text-[10px] uppercase">
                              <Check className="w-3 h-3" /> Complete &amp; Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--accent)] text-[var(--chalk)] font-mono text-[10px] uppercase">
                              Incomplete
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4 font-mono text-xs text-[var(--ink)]">
                          {isComplete ? "All 6 steps done" : STEP_NAMES[currentStep] || `Step ${currentStep}`}
                        </td>
                        <td className="px-5 py-4">
                          <div className="w-28 h-2 bg-[var(--rule)] overflow-hidden">
                            <div
                              style={{ width: `${pct}%` }}
                              className={`h-full ${isComplete ? "bg-[var(--success)]" : "bg-[var(--accent)]"}`}
                            />
                          </div>
                          <span className="font-mono text-[10px] text-[var(--ink-muted)]">
                            {currentStep}/6 ({pct}%)
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setPayLinkBizId(biz.id);
                              setGeneratedUrl(null);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-[var(--ink)] hover:bg-[var(--accent)] text-[var(--chalk)] text-xs font-medium cursor-pointer"
                          >
                            <Send className="w-3 h-3" /> Send Payment Link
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

        {/* TAB 3: LIVE DODO PAYMENTS FEED */}
        {tab === "revenue" && (
          <div className="bg-[var(--surface)] border-2 border-[var(--ink)] overflow-x-auto">
            <div className="px-5 py-4 border-b border-[var(--ink)] bg-[var(--paper)] flex items-center justify-between">
              <h2 className="font-medium text-sm">
                Live Dodo Payments Ledger ({metrics?.source === "dodo_live" ? "Live Mode" : "Demo"})
              </h2>
              <span className="font-mono text-xs text-[var(--success)] font-semibold">
                Total Earned: {formatAmount(metrics?.totalRevenueGbp ?? 0, 2)} ({currency})
              </span>
            </div>
            {!metrics || metrics.recentPayments.length === 0 ? (
              <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
                No Stamply live payments recorded yet. Send a payment link from the Shops tab!
              </div>
            ) : (
              <table className="w-full text-left text-sm min-w-[640px]">
                <thead className="border-b border-[var(--rule)] font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                  <tr>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Plan / Shop</th>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Invoice</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--rule)]">
                  {metrics.recentPayments.map((p) => (
                    <tr key={p.id} className="hover:bg-[var(--paper)]/70">
                      <td className="px-5 py-3.5">
                        <p className="font-medium">{p.customerName}</p>
                        <p className="text-xs text-[var(--ink-muted)]">{p.customerEmail}</p>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs">
                        {p.plan} {p.businessSlug ? `· ${p.businessSlug}` : ""}
                      </td>
                      <td className="px-5 py-3.5 font-mono font-semibold tabular-nums">
                        {formatAmount(p.amountGbp, 2)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`font-mono text-[10px] uppercase px-2 py-0.5 border ${
                            p.status === "succeeded"
                              ? "border-[var(--success)] text-[var(--success)]"
                              : "border-[var(--accent)] text-[var(--accent)]"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {p.invoiceUrl ? (
                          <a
                            href={p.invoiceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs underline hover:text-[var(--accent)]"
                          >
                            Invoice <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* TAB 4: INVITE CODES */}
        {tab === "invites" && (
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
                  className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] font-mono text-sm uppercase"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase text-[var(--ink-muted)] mb-1">
                  Link to shop
                </label>
                <select
                  value={invBizId}
                  onChange={(e) => setInvBizId(e.target.value)}
                  className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] text-sm"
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
                  className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] font-mono text-sm"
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
                  className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] text-sm"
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
                        <td className="px-5 py-4">{biz ? biz.name : "New shop sign-up"}</td>
                        <td className="px-5 py-4 text-[var(--ink-muted)] text-xs">{inv.note}</td>
                        <td className="px-5 py-4 font-mono tabular-nums">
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
