"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import QRCode from "qrcode";
import {
  Check,
  Gift,
  RefreshCw,
  Share2,
  Smartphone,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import {
  CardDesignStyle,
  WalletPassPreview,
} from "@/components/WalletPassPreview";

interface LiveCardData {
  member_code: string;
  first_name: string;
  stamps: number;
  total_visits: number;
  rewards_redeemed: number;
  business_name: string;
  business_slug: string;
  reward_title: string;
  stamps_required: number;
  brand_color: string;
  accent_color: string;
  design_id: string;
  logo_url?: string | null;
  photo_url?: string | null;
}

function LiveCustomerCardInner() {
  const params = useParams<{ code: string }>();
  const searchParams = useSearchParams();
  const code = decodeURIComponent(params?.code || "PR1-4092").toUpperCase();

  const [card, setCard] = useState<LiveCardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [showAndroidTip, setShowAndroidTip] = useState(false);

  const loadCard = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const res = await fetch(`/api/card/${encodeURIComponent(code)}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.ok && data.card) {
            setCard(data.card as LiveCardData);
            return;
          }
        }
        // Fallback preview using URL params if the shop hasn't run upgrade_v2.sql yet
        setCard({
          member_code: code,
          first_name: searchParams?.get("name") || "Regular",
          stamps: Number(searchParams?.get("stamps") || 1),
          total_visits: 1,
          rewards_redeemed: 0,
          business_name: searchParams?.get("shop") || "Amber Roast Coffee",
          business_slug: searchParams?.get("slug") || "amber-roast",
          reward_title:
            searchParams?.get("reward") || "One free coffee on the house",
          stamps_required: Number(searchParams?.get("total") || 8),
          brand_color: searchParams?.get("bg") || "#17181B",
          accent_color: searchParams?.get("accent") || "#D9432F",
          design_id: searchParams?.get("design") || "classic",
        });
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [code, searchParams]
  );

  useEffect(() => {
    loadCard(false);
  }, [loadCard]);

  useEffect(() => {
    QRCode.toDataURL(code, {
      width: 240,
      margin: 1,
      color: { dark: "#17181B", light: "#FBF8F2" },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => {});
  }, [code]);

  const handleShareOrSave = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${card?.business_name || "Stamply"} Loyalty Card`,
          text: `My live loyalty card (${code})`,
          url: shareUrl,
        });
        return;
      } catch {
        // user cancelled share
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // ignore
    }
    setShowAndroidTip(true);
  };

  const rewardReady = card ? card.stamps >= card.stamps_required : false;

  const applePassUrl = card
    ? `/api/wallet/apple?member=${encodeURIComponent(card.member_code)}&shop=${encodeURIComponent(
        card.business_name
      )}&reward=${encodeURIComponent(card.reward_title)}&stamps=${card.stamps}&total=${
        card.stamps_required
      }&bg=${encodeURIComponent(card.brand_color)}&accent=${encodeURIComponent(
        card.accent_color
      )}`
    : "#";

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <SiteHeader />

      <main className="flex-1 max-w-md w-full mx-auto px-5 py-10 space-y-6">
        {loading || !card ? (
          <div className="bg-[var(--surface)] border-2 border-[var(--ink)] p-8 text-center">
            <p className="font-mono text-xs text-[var(--ink-muted)]">
              Loading your live loyalty card…
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent)]">
                  Live Pass · {card.member_code}
                </p>
                <h1 className="font-display text-3xl font-medium leading-tight">
                  {card.first_name}&apos;s {card.business_name} Card
                </h1>
              </div>
              <button
                type="button"
                onClick={() => loadCard(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-[var(--ink)] bg-[var(--surface)] text-xs font-mono hover:bg-[var(--ink)] hover:text-[var(--chalk)] transition-colors cursor-pointer shrink-0"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
            </div>

            {rewardReady && (
              <div className="p-4 bg-[var(--success)] text-[var(--chalk)] border-2 border-[var(--ink)] flex items-center gap-2.5 text-sm font-medium">
                <Gift className="w-5 h-5 shrink-0" />
                <span>
                  Full card! Show this screen at the counter to claim:{" "}
                  <strong>{card.reward_title}</strong>
                </span>
              </div>
            )}

            {/* Live Visual Loyalty Card */}
            <WalletPassPreview
              key={`${card.stamps}-${card.stamps_required}`}
              businessName={card.business_name}
              rewardTitle={card.reward_title}
              designStyle={(card.design_id as CardDesignStyle) || "classic"}
              totalStamps={card.stamps_required}
              headerBg={card.brand_color || "#17181B"}
              accentColor={card.accent_color || "#D9432F"}
              logoUrl={card.logo_url || undefined}
              photoUrl={card.photo_url || undefined}
              initialStamps={card.stamps}
              interactive={false}
            />

            {/* Real Scannable Counter QR Code */}
            <div className="bg-[var(--surface)] border-2 border-[var(--ink)] p-6 text-center shadow-[6px_6px_0px_#DDD6C8]">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] mb-3">
                Show this QR at the till to collect a stamp
              </p>
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`Loyalty card QR for ${card.member_code}`}
                  className="w-44 h-44 mx-auto border border-[var(--rule)] bg-[var(--surface)] p-2"
                />
              ) : (
                <div className="w-44 h-44 mx-auto border border-[var(--rule)] flex items-center justify-center font-mono text-xs text-[var(--ink-muted)]">
                  Generating QR…
                </div>
              )}
              <p className="mt-3 font-mono text-lg font-bold tracking-[0.18em]">
                {card.member_code}
              </p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                {card.stamps} of {card.stamps_required} stamps collected ·{" "}
                {card.total_visits} visit{card.total_visits === 1 ? "" : "s"}
              </p>
            </div>

            {/* Wallet & Android Home Screen Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={applePassUrl}
                className="py-3.5 px-4 bg-[var(--ink)] hover:bg-[var(--accent)] text-[var(--chalk)] text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Smartphone className="w-4 h-4" strokeWidth={1.5} />
                Add to Apple Wallet
              </a>
              <button
                type="button"
                onClick={handleShareOrSave}
                className="py-3.5 px-4 border-2 border-[var(--ink)] bg-[var(--surface)] hover:bg-[var(--ink)] hover:text-[var(--chalk)] text-[var(--ink)] text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-4 h-4 text-[var(--success)]" /> Card Link Copied
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" strokeWidth={1.5} /> Save on Android / Share
                  </>
                )}
              </button>
            </div>

            {showAndroidTip && (
              <div className="p-4 bg-[var(--surface)] border border-[var(--rule)] text-xs text-[var(--ink-muted)] leading-relaxed">
                <p className="font-medium text-[var(--ink)] inline-flex items-center gap-1.5 mb-1">
                  <Smartphone className="w-3.5 h-3.5 text-[var(--accent)]" /> Save to your Android Home Screen
                </p>
                <p>
                  Tap the browser menu (<strong>⋮</strong>) in Chrome and select{" "}
                  <strong>&ldquo;Add to Home screen&rdquo;</strong>. Your live stamp card stays
                  one tap away and updates automatically after every visit.
                </p>
              </div>
            )}

            <p className="text-center font-mono text-[10px] text-[var(--ink-muted)]">
              Zero personal data stored in QR · Powered by{" "}
              <Link href="/" className="underline hover:text-[var(--ink)]">
                Stamply
              </Link>
            </p>
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}

export default function LiveCustomerCardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--paper)]" />}>
      <LiveCustomerCardInner />
    </Suspense>
  );
}
