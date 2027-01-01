"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import jsQR from "jsqr";
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CameraOff,
  Check,
  Gift,
  KeyRound,
  Lock,
  LogOut,
  QrCode,
  RefreshCw,
  Search,
  Stamp,
  Wifi,
  WifiOff,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

interface ScannerBusiness {
  id: string;
  name: string;
  slug: string;
  reward_title: string;
  stamps_required: number;
  brand_color?: string;
  accent_color?: string;
}

interface MemberCard {
  customer_id: string;
  member_code: string;
  first_name: string;
  stamps: number;
  total_visits: number;
  rewards_redeemed: number;
  business_name: string;
  business_slug: string;
  reward_title: string;
  stamps_required: number;
}

interface QueuedAction {
  id: string;
  memberCode: string;
  businessSlug: string;
  action: "stamp" | "redeem";
  createdAt: string;
}

interface RecentLog {
  id: string;
  memberCode: string;
  firstName: string;
  action: "stamp" | "redeem";
  stampsText: string;
  time: string;
  queued?: boolean;
}

const OFFLINE_QUEUE_KEY = "stamply_scanner_offline_queue_v1";
const SESSION_KEY = "stamply_scanner_shift_v1";

function StaffScannerInner() {
  const searchParams = useSearchParams();
  const initialSlug = searchParams?.get("shop") || "amber-roast";

  const [shops, setShops] = useState<{ slug: string; name: string }[]>([
    { slug: "amber-roast", name: "Amber Roast Coffee" },
    { slug: "velvet-crumb", name: "Velvet Crumb Bakery" },
    { slug: "north-street-barbers", name: "North Street Barbers" },
  ]);
  const [selectedSlug, setSelectedSlug] = useState(initialSlug);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [verifyingPin, setVerifyingPin] = useState(false);

  const [session, setSession] = useState<{
    staffName: string;
    business: ScannerBusiness;
  } | null>(null);

  const [isOnline, setIsOnline] = useState(true);
  const [offlineQueue, setOfflineQueue] = useState<QueuedAction[]>([]);
  const [recentLogs, setRecentLogs] = useState<RecentLog[]>([]);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastScannedRef = useRef<{ code: string; at: number }>({ code: "", at: 0 });

  const [memberInput, setMemberInput] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [activeCard, setActiveCard] = useState<MemberCard | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState<{
    type: "success" | "redeem" | "warn" | "error";
    text: string;
  } | null>(null);

  // Load shops from Supabase + restore shift & offline queue
  useEffect(() => {
    setIsOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    try {
      const rawQ = localStorage.getItem(OFFLINE_QUEUE_KEY);
      if (rawQ) setOfflineQueue(JSON.parse(rawQ) as QueuedAction[]);
      const rawSess = sessionStorage.getItem(SESSION_KEY);
      if (rawSess) setSession(JSON.parse(rawSess));
    } catch {
      // ignore storage errors
    }

    async function fetchShops() {
      if (!isSupabaseConfigured()) return;
      const supabase = createClient();
      if (!supabase) return;
      const { data } = await supabase
        .from("businesses")
        .select("slug, name")
        .in("status", ["active", "pilot"])
        .order("created_at", { ascending: false })
        .limit(50);
      if (data && data.length > 0) {
        setShops(data);
        if (!searchParams?.get("shop") && !data.some((s) => s.slug === selectedSlug)) {
          setSelectedSlug(data[0].slug);
        }
      }
    }
    fetchShops();
  }, [searchParams, selectedSlug]);

  // Online/offline listeners + automatic queue flush
  const flushOfflineQueue = useCallback(async () => {
    let queue: QueuedAction[] = [];
    try {
      const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
      queue = raw ? (JSON.parse(raw) as QueuedAction[]) : [];
    } catch {
      return;
    }
    if (queue.length === 0) return;

    const remaining: QueuedAction[] = [];
    for (const item of queue) {
      try {
        const res = await fetch("/api/scanner/stamp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            memberCode: item.memberCode,
            businessSlug: item.businessSlug,
            action: item.action,
            idempotencyKey: item.id,
          }),
        });
        if (!res.ok && res.status >= 500) {
          remaining.push(item);
        }
      } catch {
        remaining.push(item);
      }
    }
    setOfflineQueue(remaining);
    try {
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(remaining));
    } catch {
      // ignore
    }
    if (remaining.length === 0 && queue.length > 0) {
      setBanner({
        type: "success",
        text: `Back online — synced ${queue.length} queued stamp${queue.length > 1 ? "s" : ""}.`,
      });
    }
  }, []);

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      flushOfflineQueue();
    };
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [flushOfflineQueue]);

  // Stop camera helper
  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const lookupMember = useCallback(async (rawCode: string) => {
    const cleaned = rawCode.trim();
    if (!cleaned) return;
    setLookupError("");
    setBanner(null);
    setLookupLoading(true);
    try {
      const res = await fetch(
        `/api/scanner/lookup?code=${encodeURIComponent(cleaned)}`
      );
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setActiveCard(null);
        setLookupError(data.error || "Member card not found.");
        return;
      }
      setActiveCard(data.card);
      setMemberInput(data.card.member_code);
    } catch {
      setLookupError("Offline — enter the member code and tap Stamp to queue it.");
    } finally {
      setLookupLoading(false);
    }
  }, []);

  // Start live back-camera QR scanner
  const startCamera = async () => {
    setCameraError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 640 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);

      requestAnimationFrame(() => {
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        video.setAttribute("playsinline", "true");
        video.play().catch(() => {});

        const scanFrame = () => {
          if (!videoRef.current || !canvasRef.current || !streamRef.current) return;
          const v = videoRef.current;
          const c = canvasRef.current;
          if (v.readyState === v.HAVE_ENOUGH_DATA && v.videoWidth > 0) {
            c.width = v.videoWidth;
            c.height = v.videoHeight;
            const ctx = c.getContext("2d", { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(v, 0, 0, c.width, c.height);
              const imgData = ctx.getImageData(0, 0, c.width, c.height);
              const decoded = jsQR(imgData.data, imgData.width, imgData.height, {
                inversionAttempts: "dontInvert",
              });
              if (decoded?.data) {
                const now = Date.now();
                if (
                  decoded.data !== lastScannedRef.current.code ||
                  now - lastScannedRef.current.at > 3000
                ) {
                  lastScannedRef.current = { code: decoded.data, at: now };
                  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
                    navigator.vibrate(12);
                  }
                  stopCamera();
                  lookupMember(decoded.data);
                  return;
                }
              }
            }
          }
          rafRef.current = requestAnimationFrame(scanFrame);
        };
        rafRef.current = requestAnimationFrame(scanFrame);
      });
    } catch {
      setCameraError(
        "Camera permission blocked or unavailable on this device. Type the member code (e.g. PR1-4092) below."
      );
      setCameraActive(false);
    }
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError("");
    setVerifyingPin(true);
    try {
      const res = await fetch("/api/scanner/verify-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessSlug: selectedSlug, pin }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setPinError(data.error || "Incorrect PIN.");
        return;
      }
      const nextSession = {
        staffName: data.staff_name || "Counter Staff",
        business: data.business as ScannerBusiness,
      };
      setSession(nextSession);
      try {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
      } catch {
        // ignore
      }
    } catch {
      setPinError("Network error verifying PIN.");
    } finally {
      setVerifyingPin(false);
    }
  };

  const handleStampOrRedeem = async (action: "stamp" | "redeem") => {
    if (!session) return;
    const code = (activeCard?.member_code || memberInput).trim().toUpperCase();
    if (!code) {
      setLookupError("Scan a pass or type a Card ID first.");
      return;
    }

    const idempotencyKey = `${code}-${action}-${Date.now()}`;
    setSubmitting(true);
    setBanner(null);

    if (!isOnline) {
      const item: QueuedAction = {
        id: idempotencyKey,
        memberCode: code,
        businessSlug: session.business.slug,
        action,
        createdAt: new Date().toISOString(),
      };
      const nextQueue = [...offlineQueue, item];
      setOfflineQueue(nextQueue);
      try {
        localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(nextQueue));
      } catch {
        // ignore
      }
      setBanner({
        type: "warn",
        text: "No signal. Saved to offline queue — we'll sync automatically when back online.",
      });
      setRecentLogs((prev) => [
        {
          id: idempotencyKey,
          memberCode: code,
          firstName: activeCard?.first_name || code,
          action,
          stampsText: "Queued",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          queued: true,
        },
        ...prev.slice(0, 9),
      ]);
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/scanner/stamp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberCode: code,
          businessSlug: session.business.slug,
          action,
          idempotencyKey,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setBanner({
          type: data.duplicate_window ? "warn" : "error",
          text: data.error || "Could not record stamp.",
        });
        return;
      }

      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(action === "redeem" ? [15, 40, 25] : 12);
      }

      if (activeCard) {
        setActiveCard({
          ...activeCard,
          stamps: data.stamps,
          total_visits: activeCard.total_visits + (action === "stamp" ? 1 : 0),
          rewards_redeemed: activeCard.rewards_redeemed + (data.redeemed ? 1 : 0),
        });
      }

      setBanner({
        type: data.redeemed ? "redeem" : "success",
        text: data.redeemed
          ? `Reward redeemed for ${data.first_name}! Card reset to 0/${data.stamps_required}.`
          : data.reward_ready
          ? `Full card! Hand over: ${data.reward_title} and tap Redeem.`
          : `Stamped (${data.stamps}/${data.stamps_required}). They'll think you're psychic.`,
      });

      setRecentLogs((prev) => [
        {
          id: idempotencyKey,
          memberCode: data.member_code,
          firstName: data.first_name || data.member_code,
          action,
          stampsText: data.redeemed ? "Redeemed" : `${data.stamps}/${data.stamps_required}`,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
        ...prev.slice(0, 9),
      ]);
    } catch {
      setBanner({
        type: "error",
        text: "Connection dropped mid-stamp. Tap again to queue offline.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // PIN GATE SCREEN
  if (!session) {
    return (
      <div className="min-h-screen bg-[var(--night)] text-[var(--chalk)] flex flex-col justify-between p-5">
        <header className="flex items-center justify-between border-b border-white/10 pb-4">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm text-zinc-300 hover:text-white min-h-[48px]"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Dashboard
          </Link>
          <span className="font-mono text-xs text-zinc-400">Staff Scanner</span>
        </header>

        <main className="max-w-sm w-full mx-auto py-8">
          <div className="border border-white/15 bg-[#191B1F] p-6 sm:p-7 space-y-5">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 bg-[var(--accent)] flex items-center justify-center shrink-0">
                <KeyRound className="w-5 h-5 text-[var(--chalk)]" strokeWidth={1.5} />
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
                  Counter Device Login
                </p>
                <h1 className="font-display text-2xl font-medium">Unlock Scanner</h1>
              </div>
            </div>

            <form onSubmit={handlePinSubmit} className="space-y-4">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-zinc-400 mb-1.5">
                  Select Shop
                </label>
                <select
                  value={selectedSlug}
                  onChange={(e) => setSelectedSlug(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 bg-[var(--night)] border border-white/20 text-sm text-[var(--chalk)] focus:outline-none focus:border-[var(--accent)]"
                >
                  {shops.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-zinc-400 mb-1.5">
                  4-Digit Staff PIN
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                  placeholder="••••"
                  className="w-full min-h-[52px] px-4 bg-[var(--night)] border border-white/20 font-mono text-2xl tracking-[0.5em] text-center text-[var(--chalk)] focus:outline-none focus:border-[var(--accent)]"
                />
                <p className="mt-1.5 font-mono text-[10px] text-zinc-400">
                  Pilot default PIN is <span className="text-zinc-200">1234</span> until you add custom staff PINs in Dashboard.
                </p>
              </div>

              {pinError && (
                <p className="text-xs text-[#FF8A7A] border border-[var(--accent)] bg-[var(--accent)]/10 px-3 py-2.5">
                  {pinError}
                </p>
              )}

              <button
                type="submit"
                disabled={verifyingPin || pin.length < 4}
                className="w-full min-h-[52px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] font-medium text-base flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                <Lock className="w-4 h-4" strokeWidth={1.5} />
                {verifyingPin ? "Checking PIN…" : "Start Shift"}
              </button>
            </form>
          </div>
        </main>

        <footer className="text-center font-mono text-[11px] text-zinc-500 pt-4 border-t border-white/10">
          Stamply Counter Scanner · 5-min anti-fraud window · Offline queue ready
        </footer>
      </div>
    );
  }

  const isRewardReady =
    activeCard !== null && activeCard.stamps >= activeCard.stamps_required;

  return (
    <div className="min-h-screen bg-[var(--night)] text-[var(--chalk)] flex flex-col justify-between p-4 sm:p-5">
      <header className="flex items-center justify-between border-b border-white/10 pb-3.5 gap-2">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-zinc-300 hover:text-white min-h-[48px]"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Dashboard
        </Link>

        <div className="flex items-center gap-3">
          <div
            className={`inline-flex items-center gap-1.5 font-mono text-xs ${
              isOnline ? "text-[var(--success)]" : "text-amber-400"
            }`}
          >
            {isOnline ? (
              <Wifi className="w-3.5 h-3.5" strokeWidth={1.5} />
            ) : (
              <WifiOff className="w-3.5 h-3.5" strokeWidth={1.5} />
            )}
            {isOnline ? "Online" : "Offline"} · Queue {offlineQueue.length}
          </div>

          <button
            type="button"
            onClick={() => {
              stopCamera();
              sessionStorage.removeItem(SESSION_KEY);
              setSession(null);
              setPin("");
            }}
            className="inline-flex items-center gap-1 px-2.5 py-2 border border-white/15 text-xs text-zinc-300 hover:text-white min-h-[40px] cursor-pointer"
            title="Lock scanner"
          >
            <LogOut className="w-3.5 h-3.5" /> Lock
          </button>
        </div>
      </header>

      <main className="max-w-md w-full mx-auto py-5 space-y-5 flex-1">
        <div className="text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
            {session.business.name} · Staff: {session.staffName}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-medium mt-1">
            Scan customer pass
          </h1>
        </div>

        {/* Camera Viewport */}
        <div className="border border-white/15 bg-[#191B1F] p-5 space-y-4">
          {cameraActive ? (
            <div className="space-y-3">
              <div className="relative aspect-square max-w-[280px] mx-auto bg-black overflow-hidden border-2 border-[var(--accent)]">
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover"
                  playsInline
                  muted
                />
                <canvas ref={canvasRef} className="hidden" />
                <div className="pointer-events-none absolute inset-6 border-2 border-white/60" />
                <p className="absolute bottom-2 inset-x-0 text-center font-mono text-[10px] bg-black/70 py-1 text-zinc-200">
                  Point at customer&apos;s Apple Wallet or live card QR
                </p>
              </div>
              <button
                type="button"
                onClick={stopCamera}
                className="w-full min-h-[48px] border border-white/25 text-xs font-mono uppercase tracking-wider text-zinc-200 flex items-center justify-center gap-2 cursor-pointer"
              >
                <CameraOff className="w-4 h-4" /> Stop Camera
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={startCamera}
              className="w-full min-h-[56px] bg-white text-[var(--ink)] hover:bg-zinc-200 font-medium text-base flex items-center justify-center gap-2.5 cursor-pointer transition-colors"
            >
              <Camera className="w-5 h-5" strokeWidth={1.75} />
              Open Camera to Scan QR
            </button>
          )}

          {cameraError && (
            <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 p-3">
              {cameraError}
            </p>
          )}

          {/* Manual Member Code Lookup */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              lookupMember(memberInput);
            }}
            className="space-y-2 pt-2 border-t border-white/10"
          >
            <label className="block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              Or enter Card ID manually
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={memberInput}
                onChange={(e) => setMemberInput(e.target.value.toUpperCase())}
                placeholder="PR1-4092"
                className="flex-1 min-h-[48px] px-3.5 bg-[var(--night)] border border-white/20 font-mono text-base uppercase text-[var(--chalk)] tracking-widest focus:outline-none focus:border-[var(--accent)]"
              />
              <button
                type="submit"
                disabled={lookupLoading || !memberInput.trim()}
                className="min-h-[48px] px-4 border border-white/25 bg-[#23262C] hover:bg-[#2C3038] text-sm font-medium inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                {lookupLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
                Find
              </button>
            </div>
          </form>

          {lookupError && (
            <p className="text-xs text-[#FF8A7A] border border-[var(--accent)]/60 bg-[var(--accent)]/10 p-3">
              {lookupError}
            </p>
          )}

          {/* Active Member Card Panel */}
          {activeCard && (
            <div className="border border-white/20 bg-[var(--night)] p-4 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    {activeCard.member_code} · {activeCard.business_name}
                  </p>
                  <p className="font-display text-2xl font-medium mt-0.5">
                    {activeCard.first_name}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-[10px] uppercase text-zinc-400">Stamps</p>
                  <p className="font-mono text-2xl font-bold tabular-nums text-[var(--chalk)]">
                    {activeCard.stamps}/{activeCard.stamps_required}
                  </p>
                </div>
              </div>

              {/* Stamp dots bar */}
              <div className="grid grid-cols-8 gap-1.5">
                {Array.from({ length: activeCard.stamps_required }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-3 border ${
                      i < activeCard.stamps
                        ? "bg-[var(--accent)] border-[var(--accent)]"
                        : "bg-transparent border-white/25"
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Reward: {activeCard.reward_title}</span>
                <span className="font-mono">{activeCard.total_visits} visits</span>
              </div>

              {isRewardReady ? (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  disabled={submitting}
                  onClick={() => handleStampOrRedeem("redeem")}
                  className="w-full min-h-[56px] bg-[var(--success)] hover:opacity-95 text-[var(--chalk)] font-medium text-base flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Gift className="w-5 h-5" strokeWidth={1.75} />
                  {submitting ? "Redeeming…" : "Hand Over Reward & Redeem"}
                </motion.button>
              ) : (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  disabled={submitting}
                  onClick={() => handleStampOrRedeem("stamp")}
                  className="w-full min-h-[56px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] font-medium text-base flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Stamp className="w-5 h-5" strokeWidth={1.75} />
                  {submitting ? "Stamping…" : "Add 1 Stamp"}
                </motion.button>
              )}
            </div>
          )}

          {/* Status Feedback Banner */}
          <AnimatePresence>
            {banner && (
              <motion.div
                key={banner.text}
                initial={{ opacity: 0, y: 6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 420, damping: 20 }}
                className={`p-3.5 text-sm font-medium flex items-center gap-2.5 ${
                  banner.type === "success" || banner.type === "redeem"
                    ? "bg-[var(--success)] text-[var(--chalk)]"
                    : banner.type === "warn"
                    ? "bg-amber-500/20 border border-amber-400 text-amber-200"
                    : "bg-[var(--accent)]/20 border border-[var(--accent)] text-[#FF9E91]"
                }`}
              >
                {banner.type === "success" || banner.type === "redeem" ? (
                  <Check className="w-5 h-5 shrink-0" strokeWidth={2.25} />
                ) : (
                  <AlertTriangle className="w-5 h-5 shrink-0" strokeWidth={1.75} />
                )}
                <span>{banner.text}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Last 10 Stamps Shift Feed */}
        <div className="border border-white/10 bg-[#191B1F] p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400 inline-flex items-center gap-1.5">
              <QrCode className="w-3.5 h-3.5" /> Shift Activity (Last 10)
            </p>
            {offlineQueue.length > 0 && isOnline && (
              <button
                type="button"
                onClick={flushOfflineQueue}
                className="font-mono text-[10px] text-[var(--accent)] underline cursor-pointer"
              >
                Sync {offlineQueue.length} queued
              </button>
            )}
          </div>
          {recentLogs.length === 0 ? (
            <p className="text-xs text-zinc-500">
              No stamps scanned this shift yet. Tap &ldquo;Open Camera to Scan QR&rdquo; above.
            </p>
          ) : (
            <ul className="divide-y divide-white/10 text-xs">
              {recentLogs.map((log) => (
                <li key={log.id} className="py-2 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-medium text-zinc-100">{log.firstName}</span>{" "}
                    <span className="font-mono text-[10px] text-zinc-400">
                      ({log.memberCode})
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span
                      className={
                        log.queued
                          ? "text-amber-300"
                          : log.action === "redeem"
                          ? "text-[var(--success)]"
                          : "text-zinc-200"
                      }
                    >
                      {log.stampsText}
                    </span>
                    <span className="text-zinc-500">{log.time}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      <footer className="text-center font-mono text-[11px] text-zinc-500 pt-3 border-t border-white/10">
        5-min anti-fraud window · Idempotent offline queue · Live Apple Wallet push updates
      </footer>
    </div>
  );
}

export default function StaffScannerPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--night)]" />}>
      <StaffScannerInner />
    </Suspense>
  );
}
