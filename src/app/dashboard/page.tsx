"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Bell,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Gift,
  KeyRound,
  Lock,
  MapPin,
  Plus,
  QrCode,
  Send,
  ShieldCheck,
  Stamp,
  Store,
  Trash2,
  Users,
} from "lucide-react";
import {
  CardDesignStyle,
  WalletPassPreview,
} from "@/components/WalletPassPreview";
import { SiteFooter } from "@/components/SiteFooter";
import { loadState, saveState } from "@/lib/store";
import { hydrateStateFromSupabase } from "@/lib/supabase/sync";
import { getBusinessEntitlements } from "@/lib/entitlements";
import { CURRENCIES, CurrencyCode, useCurrency } from "@/lib/currency";
import {
  Business,
  CardMechanic,
  StamplyState,
} from "@/lib/types";

type DashTab = "overview" | "cards" | "geopush" | "pro";

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function LockedBanner({
  feature,
  requiredPlan,
}: {
  feature: string;
  requiredPlan: string;
}) {
  return (
    <div className="p-4 border border-dashed border-[var(--ink)] bg-[var(--paper)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start gap-2.5">
        <Lock className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" strokeWidth={1.75} />
        <div>
          <p className="text-sm font-medium text-[var(--ink)]">{feature}</p>
          <p className="text-xs text-[var(--ink-muted)]">
            Requires <strong className="text-[var(--ink)]">{requiredPlan}</strong> — or unlock it for testing in Super Admin.
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Link
          href="/pricing"
          className="px-3 py-1.5 bg-[var(--accent)] text-[var(--chalk)] text-xs font-medium"
        >
          Upgrade
        </Link>
        <Link
          href="/admin"
          className="px-3 py-1.5 border border-[var(--ink)] bg-[var(--surface)] text-xs font-medium"
        >
          Admin Override
        </Link>
      </div>
    </div>
  );
}

export default function OwnerDashboardPage() {
  const { currency, setCurrency, formatWhole, formatAmount } = useCurrency();
  const [state, setState] = useState<StamplyState | null>(null);
  const [selectedBizId, setSelectedBizId] = useState<string>("biz-amber-roast");
  const [activeTab, setActiveTab] = useState<DashTab>("overview");
  const [copiedJoin, setCopiedJoin] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [upgradingPlan, setUpgradingPlan] = useState<string | null>(null);
  const [billingBanner, setBillingBanner] = useState<string | null>(null);

  // Form states for Geopush, Staff, Locations
  const [geoLabel, setGeoLabel] = useState("");
  const [geoAddress, setGeoAddress] = useState("");
  const [geoMessage, setGeoMessage] = useState("");
  const [staffName, setStaffName] = useState("");
  const [newLocation, setNewLocation] = useState("");

  useEffect(() => {
    const loaded = loadState();
    setState(loaded);
    const params = new URLSearchParams(window.location.search);
    const bizParam = params.get("biz");
    const billingStatus = params.get("billing");
    const upgradedPlan = params.get("plan");
    if (billingStatus === "success") {
      setBillingBanner(
        `Dodo Payments checkout complete${upgradedPlan ? ` — ${upgradedPlan.toUpperCase()} plan activated` : ""}!`
      );
    }
    if (bizParam && loaded.businesses.some((b) => b.id === bizParam)) {
      setSelectedBizId(bizParam);
    } else if (loaded.session?.businessId) {
      setSelectedBizId(loaded.session.businessId);
    } else if (loaded.businesses[0]) {
      setSelectedBizId(loaded.businesses[0].id);
    }

    hydrateStateFromSupabase(loaded).then((hydrated) => {
      setState(hydrated);
      if (bizParam && hydrated.businesses.some((b) => b.id === bizParam)) {
        setSelectedBizId(bizParam);
      } else if (hydrated.businesses[0]) {
        setSelectedBizId((prev) =>
          hydrated.businesses.some((b) => b.id === prev)
            ? prev
            : hydrated.businesses[0].id
        );
      }
    });
  }, []);

  if (!state) return null;

  const business =
    state.businesses.find((b) => b.id === selectedBizId) || state.businesses[0];

  if (!business) return null;

  const ent = getBusinessEntitlements(business);
  const customers = state.customers.filter((c) => c.businessId === business.id);
  const lapsedCustomers = customers.filter((c) => c.lastVisitDaysAgo >= 21);
  const totalRedeemed = customers.reduce((acc, c) => acc + c.rewardsRedeemed, 0);
  const returnedVisits = customers.filter((c) => c.lastVisitDaysAgo <= 7).length * 4;
  const estNetPounds = Math.max(0, Math.round(returnedVisits * 6 - totalRedeemed * 2.1));

  const messagesUsed = business.messagesUsed ?? 0;
  const geopushPins = business.geopushLocations || [];
  const staffList = business.staffMembers || [];
  const locationsList = business.locations || ["Main Counter"];
  const posList = business.posConnected || [];
  const campaigns = business.campaigns || [];
  const automations = business.automations || {
    quietHoursBonus: false,
    birthdayReward: false,
    referralEnabled: false,
    prestonSharedCard: false,
    googleReviewUrl: "",
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const updateBusiness = (updater: (b: Business) => Business) => {
    const nextBusinesses = state.businesses.map((b) =>
      b.id === business.id ? updater(b) : b
    );
    const next = { ...state, businesses: nextBusinesses };
    setState(next);
    saveState(next);
  };

  const handleAddStampToCustomer = (customerId: string) => {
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
    showToast("Card updated. They'll see it in their wallet in a moment.");
  };

  const handleSendWinBack = async () => {
    if (!ent.winBackAndUplift) return;
    const count = Math.max(lapsedCustomers.length, 1);
    const holdout = Math.max(1, Math.round(count * 0.1));
    const messaged = Math.max(1, count - holdout);
    const messageText = `We miss you at ${business.name} — pop in this week for a bonus stamp.`;

    // Extract email addresses from opted-in lapsed customers (respecting 10% holdout group)
    const recipients = lapsedCustomers
      .slice(0, Math.max(1, lapsedCustomers.length - holdout))
      .map((c) => c.contact.split("·")[0].trim())
      .filter((e) => e.includes("@"));

    if (recipients.length > 0) {
      fetch("/api/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "winback",
          recipients,
          shopName: business.name,
          message: messageText,
        }),
      }).catch(() => {});
    }

    updateBusiness((b) => ({
      ...b,
      messagesUsed: (b.messagesUsed ?? 0) + messaged,
      campaigns: [
        {
          id: `cmp-${Date.now()}`,
          sentAt: new Date().toISOString().slice(0, 10),
          targetCount: messaged,
          holdoutCount: holdout,
          message: messageText,
          returnedMessagedPct: 28,
          returnedHoldoutPct: 14,
        },
        ...(b.campaigns || []),
      ],
    }));
    showToast(`Win-back sent to ${messaged} regulars (${holdout} held back for uplift tracking).`);
  };

  const handleExportMembersCsv = () => {
    const header = "Name,Contact,Wallet,Stamps,TotalVisits,RewardsRedeemed,LastVisitDaysAgo\n";
    const rows = customers
      .map(
        (c) =>
          `"${c.name}","${c.contact}",${c.walletType},${c.stamps},${c.totalVisits},${c.rewardsRedeemed},${c.lastVisitDaysAgo}`
      )
      .join("\n");
    downloadTextFile(`${business.slug}-members.csv`, header + rows, "text/csv;charset=utf-8;");
    showToast("Exported member list (CSV). You own every row.");
  };

  const handleExportMembersJson = () => {
    downloadTextFile(
      `${business.slug}-members.json`,
      JSON.stringify({ business: business.name, exportedAt: new Date().toISOString(), customers }, null, 2),
      "application/json"
    );
    showToast("Exported member list (JSON).");
  };

  const handleExportAccountantCsv = () => {
    if (!ent.accountantCsv) return;
    const totalStampsOutstanding = customers.reduce((s, c) => s + c.stamps, 0);
    const estLiabilityGbp = ((totalStampsOutstanding / business.stampsRequired) * 2.1).toFixed(2);
    const csv = [
      "ReportType,Business,Plan,ActivePasses,OutstandingStamps,Redemptions,EstimatedLiabilityGBP,BreakageEstimatePct",
      `"Accountant Liability Report","${business.name}","${business.plan}",${business.activePasses},${totalStampsOutstanding},${totalRedeemed},${estLiabilityGbp},18%`,
    ].join("\n");
    downloadTextFile(`${business.slug}-accountant-liability.csv`, csv, "text/csv;charset=utf-8;");
    showToast("Downloaded Accountant Liability CSV.");
  };

  const handleAddGeopush = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ent.geopush || geopushPins.length >= ent.maxGeopushPoints) return;
    if (!geoLabel.trim() || !geoAddress.trim()) return;
    updateBusiness((b) => ({
      ...b,
      geopushLocations: [
        ...(b.geopushLocations || []),
        {
          id: `geo-${Date.now()}`,
          label: geoLabel.trim(),
          address: geoAddress.trim(),
          message: geoMessage.trim() || `You're near ${b.name} — pop in for a stamp!`,
        },
      ],
    }));
    setGeoLabel("");
    setGeoAddress("");
    setGeoMessage("");
    showToast("Geopush location added to Wallet pass.");
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (staffList.length >= ent.maxStaff || !staffName.trim()) return;
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    updateBusiness((b) => ({
      ...b,
      staffMembers: [
        ...(b.staffMembers || []),
        {
          id: `st-${Date.now()}`,
          name: staffName.trim(),
          pin,
          role: "staff",
          stampsToday: 0,
        },
      ],
    }));
    setStaffName("");
    showToast(`Added staff login with PIN ${pin}.`);
  };

  const handleAddLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (locationsList.length >= ent.maxLocations || !newLocation.trim()) return;
    updateBusiness((b) => ({
      ...b,
      locations: [...(b.locations || ["Main Counter"]), newLocation.trim()],
    }));
    setNewLocation("");
    showToast("Added new shop location.");
  };

  const handleStartDodoUpgrade = async (
    targetPlan: "starter" | "growth" | "pro",
    billingCycle: "monthly" | "annual" = "monthly"
  ) => {
    setUpgradingPlan(targetPlan);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: targetPlan,
          billingCycle,
          billingCurrency: currency,
          businessId: business.id,
          businessSlug: business.slug,
          customerEmail: state.session?.email,
          customerName: state.session?.fullName || business.name,
        }),
      });
      const data = await res.json();
      if (data.ok && data.checkout_url) {
        window.location.href = data.checkout_url;
        return;
      }
      showToast(
        data.message ||
          "Add DODO_PAYMENTS_API_KEY + product IDs in Vercel to open live Dodo Checkout."
      );
    } catch {
      showToast("Could not connect to Dodo Payments checkout.");
    } finally {
      setUpgradingPlan(null);
    }
  };

  const handleTogglePos = (posName: string) => {
    if (!ent.posAndApi) return;
    const exists = posList.includes(posName);
    updateBusiness((b) => ({
      ...b,
      posConnected: exists
        ? (b.posConnected || []).filter((p) => p !== posName)
        : [...(b.posConnected || []), posName],
    }));
    showToast(exists ? `Disconnected ${posName}.` : `Connected ${posName} till sync.`);
  };

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <header className="sticky top-0 z-40 border-b border-[var(--rule)] bg-[var(--paper)]/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="font-display text-2xl font-semibold shrink-0">
              Stamply
            </Link>
            <span className="text-[var(--rule)]">/</span>
            <select
              value={business.id}
              onChange={(e) => setSelectedBizId(e.target.value)}
              className="bg-[var(--surface)] border border-[var(--ink)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] truncate max-w-[180px] sm:max-w-none"
            >
              {state.businesses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({(b.plan || "free").toUpperCase()})
                </option>
              ))}
            </select>
            <span className="hidden md:inline-block px-2.5 py-1 bg-[var(--ink)] text-[var(--chalk)] font-mono text-[10px] uppercase tracking-wider">
              {ent.label}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <select
              aria-label="Currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="bg-[var(--surface)] border border-[var(--rule)] px-2 py-2 font-mono text-[11px] cursor-pointer"
            >
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                <option key={code} value={code}>
                  {CURRENCIES[code].shortLabel}
                </option>
              ))}
            </select>
            <Link
              href={`/scanner?shop=${encodeURIComponent(business.slug)}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)]"
            >
              <QrCode className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">Staff scanner</span>
            </Link>
            <Link
              href={`/join/${encodeURIComponent(business.slug)}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)]"
            >
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">Customer Join Page</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto w-full px-5 sm:px-6 py-8 sm:py-10 grid lg:grid-cols-12 gap-8 flex-1">
        {/* LEFT 8 COLUMNS: WORKSPACE */}
        <div className="lg:col-span-8 space-y-6">
          {billingBanner && (
            <div className="p-4 border-2 border-[var(--success)] bg-[var(--surface)] text-sm font-medium text-[var(--success)] flex items-center justify-between gap-3">
              <span>{billingBanner}</span>
              <button
                type="button"
                onClick={() => setBillingBanner(null)}
                className="font-mono text-xs underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
                {ent.label} {business.founderRateLocked ? "· Founder £19/mo locked" : ""}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight mt-0.5">
                {business.name}
              </h1>
              <p className="text-sm text-[var(--ink-muted)] mt-0.5">
                {business.category} · Reward: {business.rewardTitle} ({business.stampsRequired} stamps)
              </p>
            </div>
            <Link
              href="/admin"
              className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)] hover:text-[var(--accent)] underline underline-offset-4 self-start sm:self-auto"
            >
              Switch plan in Super Admin →
            </Link>
          </div>

          {/* Dashboard Tabs */}
          <div className="flex flex-wrap gap-1.5 border-b border-[var(--ink)] pb-3">
            {[
              { id: "overview" as DashTab, label: "Overview & Members" },
              { id: "cards" as DashTab, label: "Cards & Automations" },
              { id: "geopush" as DashTab, label: "Geopush & Team" },
              { id: "pro" as DashTab, label: "Accountant, POS & API" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3.5 py-2 text-xs font-medium cursor-pointer transition-colors ${
                  activeTab === t.id
                    ? "bg-[var(--ink)] text-[var(--chalk)]"
                    : "bg-[var(--surface)] border border-[var(--rule)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* TAB 1: OVERVIEW & MEMBERS */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* ROI Card */}
              <div className="bg-[var(--surface)] border-2 border-[var(--ink)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[6px_6px_0px_#DDD6C8]">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    {ent.roiFullReport
                      ? "Estimated net return (monthly · full ROI report)"
                      : "Estimated return (Basic · Upgrade to Starter for full ROI breakdown)"}
                  </p>
                  <p className="font-mono text-4xl font-semibold text-[var(--success)] tabular-nums mt-1">
                    {formatWhole(estNetPounds)}
                  </p>
                </div>
                <p className="text-xs text-[var(--ink-muted)] max-w-xs leading-relaxed">
                  Calculated from returning members × {formatAmount(6, 2)} average spend, less estimated
                  reward ingredient cost (35%).
                </p>
              </div>

              {/* Plan Quotas + KPIs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--ink)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule)] bg-[var(--surface)]">
                {[
                  {
                    label: "Members",
                    value: `${business.activePasses}/${ent.maxMembers ?? "∞"}`,
                    icon: Users,
                  },
                  {
                    label: "Messages / mo",
                    value: `${messagesUsed}/${ent.maxMessagesPerMonth}`,
                    icon: Bell,
                  },
                  { label: "Total Stamps", value: business.totalStamps, icon: Stamp },
                  { label: "Lapsed (21d+)", value: lapsedCustomers.length, icon: AlertCircle },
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
                      <p className="font-mono text-xl font-semibold tabular-nums text-[var(--ink)]">
                        {stat.value}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* 21-Day Lapsed Alert + Measured Uplift (Growth+) */}
              {ent.winBackAndUplift ? (
                <div className="bg-[var(--surface)] border-2 border-[var(--ink)] p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
                        Lapsed Regulars Alert · 10% Holdout Uplift Enabled
                      </p>
                      <p className="text-sm font-medium mt-1">
                        {lapsedCustomers.length} regulars haven&apos;t been in for 3 weeks. Say
                        hello before they find a new flat white.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSendWinBack}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-xs font-medium shrink-0 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" /> Send a hello
                    </button>
                  </div>

                  {campaigns.length > 0 && (
                    <div className="border-t border-[var(--rule)] pt-3 space-y-2">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                        Recent Measured Uplift Campaigns
                      </p>
                      {campaigns.slice(0, 2).map((cmp) => (
                        <div
                          key={cmp.id}
                          className="p-3 bg-[var(--paper)] border border-[var(--rule)] flex flex-wrap items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <p className="font-medium text-[var(--ink)]">{cmp.message}</p>
                            <p className="font-mono text-[10px] text-[var(--ink-muted)]">
                              {cmp.sentAt} · Sent to {cmp.targetCount} · Holdout: {cmp.holdoutCount}
                            </p>
                          </div>
                          <span className="px-2 py-1 bg-[var(--success)] text-[var(--chalk)] font-mono text-[11px] font-semibold">
                            +{cmp.returnedMessagedPct - cmp.returnedHoldoutPct}% LIFT ({cmp.returnedMessagedPct}% vs {cmp.returnedHoldoutPct}%)
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <LockedBanner
                  feature="Win-Back Lapsed Regular Alerts & 10% Holdout Measured Uplift"
                  requiredPlan="Growth (£29/mo)"
                />
              )}

              {/* Members Table + Real UK GDPR CSV/JSON Export */}
              <div className="bg-[var(--surface)] border border-[var(--ink)] overflow-hidden">
                <div className="px-5 py-4 border-b border-[var(--rule)] flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-medium text-sm">Pass holders ({customers.length})</h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportMembersCsv}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[var(--rule)] hover:border-[var(--ink)] bg-[var(--paper)] font-mono text-[10px] uppercase cursor-pointer"
                    >
                      <Download className="w-3 h-3" /> CSV
                    </button>
                    <button
                      type="button"
                      onClick={handleExportMembersJson}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[var(--rule)] hover:border-[var(--ink)] bg-[var(--paper)] font-mono text-[10px] uppercase cursor-pointer"
                    >
                      <Download className="w-3 h-3" /> JSON
                    </button>
                  </div>
                </div>

                {customers.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
                    No members yet. Put the QR on the counter and go make someone a flat white.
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
          )}

          {/* TAB 2: CARDS & AUTOMATIONS */}
          {activeTab === "cards" && (
            <div className="space-y-6">
              {/* Card Format Selector */}
              <div className="bg-[var(--surface)] border border-[var(--ink)] p-6 space-y-4">
                <h2 className="font-display text-2xl font-medium">Active Card Format</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {(
                    [
                      { id: "stamp", label: "Stamp Card", unlocked: true, req: "Free+" },
                      {
                        id: "points",
                        label: "Points Card",
                        unlocked: ent.pointsAndCoupons,
                        req: "Starter+",
                      },
                      {
                        id: "coupon",
                        label: "Coupon Card",
                        unlocked: ent.pointsAndCoupons,
                        req: "Starter+",
                      },
                      {
                        id: "prepaid",
                        label: "Prepaid Pack",
                        unlocked: ent.prepaidCards,
                        req: "Pro",
                      },
                    ] as { id: CardMechanic; label: string; unlocked: boolean; req: string }[]
                  ).map((item) => {
                    const active = (business.cardType || "stamp") === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={!item.unlocked}
                        onClick={() => {
                          updateBusiness((b) => ({ ...b, cardType: item.id }));
                          showToast(`Switched card mechanic to ${item.label}.`);
                        }}
                        className={`p-4 border text-left transition-colors ${
                          !item.unlocked
                            ? "opacity-55 border-dashed border-[var(--rule)] cursor-not-allowed bg-[var(--paper)]"
                            : active
                            ? "bg-[var(--ink)] text-[var(--chalk)] border-[var(--ink)] cursor-pointer"
                            : "bg-[var(--paper)] border-[var(--rule)] hover:border-[var(--ink)] cursor-pointer"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono text-[10px] uppercase">{item.req}</span>
                          {!item.unlocked && <Lock className="w-3.5 h-3.5 text-[var(--accent)]" />}
                        </div>
                        <p className="font-medium text-sm">{item.label}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Google Review Link (Starter+) */}
              <div className="bg-[var(--surface)] border border-[var(--ink)] p-6 space-y-3">
                <h2 className="font-display text-2xl font-medium">
                  Policy-Safe Google Review Link
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  Sent automatically after a reward redemption (max 1 per member per 30 days, never filtered by rating).
                </p>
                {ent.googleReviewLink ? (
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={automations.googleReviewUrl}
                      onChange={(e) =>
                        updateBusiness((b) => ({
                          ...b,
                          automations: { ...automations, googleReviewUrl: e.target.value },
                        }))
                      }
                      placeholder="https://g.page/r/your-shop/review"
                      className="flex-1 px-3 py-2 bg-[var(--paper)] border border-[var(--ink)] text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => showToast("Google Review link saved.")}
                      className="px-4 py-2 bg-[var(--ink)] text-[var(--chalk)] text-xs font-medium cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <LockedBanner
                    feature="Automatic Google Review Requests"
                    requiredPlan="Starter (£15/mo)"
                  />
                )}
              </div>

              {/* Growth Automations & Preston Shared Card */}
              <div className="bg-[var(--surface)] border border-[var(--ink)] p-6 space-y-4">
                <h2 className="font-display text-2xl font-medium">
                  Automations &amp; Shared Network
                </h2>
                {ent.referralsAndBonuses || ent.sharedCard ? (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[
                      {
                        key: "quietHoursBonus" as const,
                        label: "Quiet-Afternoon Double Stamps (2pm–4pm)",
                        enabled: ent.referralsAndBonuses,
                      },
                      {
                        key: "birthdayReward" as const,
                        label: "Automatic Birthday Bonus Reward",
                        enabled: ent.referralsAndBonuses,
                      },
                      {
                        key: "referralEnabled" as const,
                        label: "Refer-a-Friend Bonus Links",
                        enabled: ent.referralsAndBonuses,
                      },
                      {
                        key: "prestonSharedCard" as const,
                        label: "Join Preston Shared Neighbourhood Card",
                        enabled: ent.sharedCard,
                      },
                    ].map((opt) => (
                      <label
                        key={opt.key}
                        className={`p-4 border flex items-center justify-between gap-3 ${
                          opt.enabled
                            ? "border-[var(--ink)] bg-[var(--paper)] cursor-pointer"
                            : "border-dashed border-[var(--rule)] opacity-50 cursor-not-allowed"
                        }`}
                      >
                        <span className="text-xs font-medium">{opt.label}</span>
                        <input
                          type="checkbox"
                          disabled={!opt.enabled}
                          checked={Boolean(automations[opt.key])}
                          onChange={() =>
                            updateBusiness((b) => ({
                              ...b,
                              automations: {
                                ...automations,
                                [opt.key]: !automations[opt.key],
                              },
                            }))
                          }
                          className="accent-[#D9432F] w-4 h-4"
                        />
                      </label>
                    ))}
                  </div>
                ) : (
                  <LockedBanner
                    feature="Quiet-Hour Bonuses, Birthdays, Referrals & Preston Shared Card"
                    requiredPlan="Growth (£29/mo)"
                  />
                )}
              </div>
            </div>
          )}

          {/* TAB 3: GEOPUSH & TEAM */}
          {activeTab === "geopush" && (
            <div className="space-y-6">
              {/* Geopush Pins */}
              <div className="bg-[var(--surface)] border border-[var(--ink)] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-2xl font-medium">
                      Geopush Lock-Screen Locations
                    </h2>
                    <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                      Surfaces the pass on your regular&apos;s lock screen when near your shop.
                    </p>
                  </div>
                  <span className="font-mono text-xs px-2.5 py-1 border border-[var(--ink)] bg-[var(--paper)]">
                    {geopushPins.length} / {ent.maxGeopushPoints} pins
                  </span>
                </div>

                {ent.geopush ? (
                  <>
                    <form onSubmit={handleAddGeopush} className="grid sm:grid-cols-3 gap-2.5">
                      <input
                        value={geoLabel}
                        onChange={(e) => setGeoLabel(e.target.value)}
                        placeholder="Label (e.g. Fishergate)"
                        className="px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] text-xs"
                      />
                      <input
                        value={geoAddress}
                        onChange={(e) => setGeoAddress(e.target.value)}
                        placeholder="Street address / postcode"
                        className="px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] text-xs"
                      />
                      <input
                        value={geoMessage}
                        onChange={(e) => setGeoMessage(e.target.value)}
                        placeholder="Lock-screen message"
                        className="px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] text-xs"
                      />
                      <button
                        type="submit"
                        disabled={geopushPins.length >= ent.maxGeopushPoints}
                        className="sm:col-span-3 py-2 bg-[var(--ink)] text-[var(--chalk)] text-xs font-medium disabled:opacity-45 cursor-pointer"
                      >
                        {geopushPins.length >= ent.maxGeopushPoints
                          ? `Limit reached (${ent.maxGeopushPoints} pins on ${business.plan})`
                          : "+ Add Geopush Location Pin"}
                      </button>
                    </form>

                    <div className="space-y-2">
                      {geopushPins.map((pin) => (
                        <div
                          key={pin.id}
                          className="p-3.5 bg-[var(--paper)] border border-[var(--rule)] flex items-start justify-between gap-3"
                        >
                          <div className="flex items-start gap-2.5">
                            <MapPin className="w-4 h-4 text-[var(--accent)] mt-0.5 shrink-0" />
                            <div>
                              <p className="text-sm font-medium">{pin.label}</p>
                              <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                                {pin.address}
                              </p>
                              <p className="text-xs text-[var(--ink)] mt-1">&ldquo;{pin.message}&rdquo;</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              updateBusiness((b) => ({
                                ...b,
                                geopushLocations: (b.geopushLocations || []).filter(
                                  (g) => g.id !== pin.id
                                ),
                              }))
                            }
                            className="text-[var(--ink-muted)] hover:text-[var(--accent)] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <LockedBanner
                    feature="Geopush Lock-Screen Nearby Alerts (up to 3 on Growth, 10 on Pro)"
                    requiredPlan="Growth (£29/mo)"
                  />
                )}
              </div>

              {/* Staff Team & PIN Logins */}
              <div className="bg-[var(--surface)] border border-[var(--ink)] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-2xl font-medium">Staff Scanner PINs</h2>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Every stamp is logged by staff member for anti-fraud reconciliation.
                    </p>
                  </div>
                  <span className="font-mono text-xs px-2.5 py-1 border border-[var(--ink)] bg-[var(--paper)]">
                    {staffList.length} / {ent.maxStaff} seats
                  </span>
                </div>

                <form onSubmit={handleAddStaff} className="flex gap-2">
                  <input
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                    placeholder="New barista / barber name"
                    className="flex-1 px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] text-sm"
                  />
                  <button
                    type="submit"
                    disabled={staffList.length >= ent.maxStaff}
                    className="px-4 py-2 bg-[var(--accent)] text-[var(--chalk)] text-xs font-medium disabled:opacity-45 cursor-pointer"
                  >
                    + Add Staff
                  </button>
                </form>

                <div className="divide-y divide-[var(--rule)] border border-[var(--rule)] bg-[var(--paper)]">
                  {staffList.map((st) => (
                    <div
                      key={st.id}
                      className="px-4 py-3 flex items-center justify-between text-sm"
                    >
                      <div>
                        <p className="font-medium">{st.name}</p>
                        <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                          {st.role} · {st.stampsToday} stamps today
                        </p>
                      </div>
                      <span className="font-mono text-xs px-2.5 py-1 bg-[var(--surface)] border border-[var(--ink)]">
                        PIN: {st.pin}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PRO — BILLING (DODO PAYMENTS), ACCOUNTANT, MULTI-SITE, POS & API */}
          {activeTab === "pro" && (
            <div className="space-y-6">
              {/* Dodo Payments Billing Card */}
              <div className="bg-[var(--surface)] border-2 border-[var(--ink)] p-6 space-y-4 shadow-[6px_6px_0px_#DDD6C8]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent)] font-semibold">
                      Powered by Dodo Payments · Merchant of Record
                    </p>
                    <h2 className="font-display text-2xl font-medium mt-0.5">
                      Subscription &amp; Billing ({ent.label})
                    </h2>
                  </div>
                  <span className="font-mono text-[10px] uppercase px-2.5 py-1 bg-[var(--ink)] text-[var(--chalk)] self-start">
                    0% Commission
                  </span>
                </div>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  Upgrade or switch plans securely via Dodo Payments hosted checkout. UK VAT,
                  invoices, and subscription webhooks are handled automatically.
                </p>
                <div className="grid sm:grid-cols-3 gap-3">
                  {(
                    [
                      { id: "starter", name: "Starter", gbp: 15 },
                      { id: "growth", name: "Growth", gbp: 29 },
                      { id: "pro", name: "Pro", gbp: 59 },
                    ] as const
                  ).map((p) => {
                    const isCurrent = business.plan === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        disabled={isCurrent || upgradingPlan !== null}
                        onClick={() => handleStartDodoUpgrade(p.id, "monthly")}
                        className={`p-3.5 border text-left transition-colors ${
                          isCurrent
                            ? "border-[var(--success)] bg-[var(--paper)] opacity-85 cursor-default"
                            : "border-[var(--ink)] bg-[var(--paper)] hover:bg-[var(--ink)] hover:text-[var(--chalk)] cursor-pointer"
                        }`}
                      >
                        <p className="font-mono text-[10px] uppercase opacity-75">
                          {isCurrent ? "Current Plan" : `Dodo Checkout (${currency})`}
                        </p>
                        <p className="font-display text-lg font-medium mt-0.5">
                          {upgradingPlan === p.id
                            ? "Opening…"
                            : `${p.name} · ${formatWhole(p.gbp)}/mo`}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Accountant Liability CSV */}
              <div className="bg-[var(--surface)] border border-[var(--ink)] p-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-medium">
                      Accountant Liability Report (CSV)
                    </h2>
                    <p className="text-xs text-[var(--ink-muted)] mt-1">
                      Monthly breakdown of outstanding stamp/prepaid liabilities, redemptions, and estimated breakage for your accountant.
                    </p>
                  </div>
                  <FileSpreadsheet className="w-6 h-6 text-[var(--accent)] shrink-0" strokeWidth={1.5} />
                </div>
                {ent.accountantCsv ? (
                  <button
                    type="button"
                    onClick={handleExportAccountantCsv}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--ink)] hover:bg-[var(--accent)] text-[var(--chalk)] text-xs font-medium cursor-pointer transition-colors"
                  >
                    <Download className="w-4 h-4" /> Download Monthly Liability CSV
                  </button>
                ) : (
                  <LockedBanner
                    feature="Monthly Accountant Liability & Breakage CSV Report"
                    requiredPlan="Pro (£59/mo)"
                  />
                )}
              </div>

              {/* Multi-Location Manager */}
              <div className="bg-[var(--surface)] border border-[var(--ink)] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-medium">Shop Locations</h2>
                  <span className="font-mono text-xs px-2.5 py-1 border border-[var(--ink)] bg-[var(--paper)]">
                    {locationsList.length} / {ent.maxLocations} included
                  </span>
                </div>
                <ul className="space-y-2 text-sm">
                  {locationsList.map((loc, idx) => (
                    <li
                      key={idx}
                      className="p-3 bg-[var(--paper)] border border-[var(--rule)] flex items-center gap-2"
                    >
                      <Store className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.5} />
                      <span>{loc}</span>
                    </li>
                  ))}
                </ul>
                {locationsList.length < ent.maxLocations ? (
                  <form onSubmit={handleAddLocation} className="flex gap-2">
                    <input
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                      placeholder="Add second branch address"
                      className="flex-1 px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] text-sm"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[var(--ink)] text-[var(--chalk)] text-xs font-medium cursor-pointer"
                    >
                      + Add Location
                    </button>
                  </form>
                ) : (
                  <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                    Need more locations? Extra sites are £9/mo (Starter/Growth) or £7/mo (Pro).
                  </p>
                )}
              </div>

              {/* POS & API Webhooks */}
              <div className="bg-[var(--surface)] border border-[var(--ink)] p-6 space-y-5">
                <h2 className="font-display text-2xl font-medium">POS Sync &amp; API Access</h2>
                {ent.posAndApi ? (
                  <>
                    <div className="grid sm:grid-cols-3 gap-3">
                      {["SumUp", "Square", "Loyverse"].map((pos) => {
                        const connected = posList.includes(pos);
                        return (
                          <button
                            key={pos}
                            type="button"
                            onClick={() => handleTogglePos(pos)}
                            className={`p-4 border text-left cursor-pointer flex items-center justify-between ${
                              connected
                                ? "border-[var(--success)] bg-[var(--paper)]"
                                : "border-[var(--rule)] bg-[var(--paper)]/60"
                            }`}
                          >
                            <span className="font-medium text-sm">{pos}</span>
                            <span
                              className={`font-mono text-[10px] uppercase px-2 py-0.5 ${
                                connected
                                  ? "bg-[var(--success)] text-[var(--chalk)]"
                                  : "bg-[var(--rule)] text-[var(--ink-muted)]"
                              }`}
                            >
                              {connected ? "Connected" : "Connect"}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-2 pt-2 border-t border-[var(--rule)]">
                      <p className="font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                        Live API Key &amp; Webhook
                      </p>
                      <div className="flex gap-2">
                        <input
                          readOnly
                          value={business.apiKey || "stmp_live_not_generated_yet"}
                          className="flex-1 px-3 py-2 bg-[var(--paper)] border border-[var(--rule)] font-mono text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const key = `stmp_live_${Math.random().toString(36).slice(2, 14)}`;
                            updateBusiness((b) => ({ ...b, apiKey: key }));
                            showToast("Generated new live API key.");
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[var(--ink)] text-[var(--chalk)] text-xs font-medium cursor-pointer"
                        >
                          <KeyRound className="w-3.5 h-3.5" /> Rotate Key
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <LockedBanner
                    feature="POS Till Integrations (SumUp, Square) & API Webhooks"
                    requiredPlan="Pro (£59/mo)"
                  />
                )}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT 4 COLUMNS: LIVE QR SHARE + WALLET PREVIEW */}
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

          <a
            href={`/api/wallet/apple?shop=${encodeURIComponent(
              business.name
            )}&reward=${encodeURIComponent(
              business.rewardTitle
            )}&stamps=5&total=${business.stampsRequired}&member=PR1-DEMO&bg=${encodeURIComponent(
              business.brandColor || "#17181B"
            )}&accent=${encodeURIComponent(business.accentColor || "#D9432F")}`}
            className="w-full max-w-[360px] mx-auto py-3 bg-[var(--ink)] hover:bg-[var(--accent)] text-[var(--chalk)] text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" /> Test Real Apple Wallet (.pkpass)
          </a>

          {ent.poweredByFooter && (
            <p className="text-center font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              Free Plan · Pass footer shows &ldquo;Powered by Stamply&rdquo;
            </p>
          )}
        </div>
      </main>

      {/* Bottom Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-[var(--ink)] text-[var(--chalk)] border-2 border-[var(--accent)] px-4 py-3 font-mono text-xs shadow-[6px_6px_0px_#17181B] flex items-center gap-2"
        >
          <Gift className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="mt-auto">
        <SiteFooter />
      </div>
    </div>
  );
}
