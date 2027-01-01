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
  SwitchCamera,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  Zap,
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
const SESSION_KEY = "stamply_scanner_shift_v2";

function playScannerTone(kind: "stamp" | "reward" | "warn") {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (kind === "stamp") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.09);
      gain.gain.setValueAtTime(0.16, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
    } else if (kind === "reward") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1);
      osc.frequency.setValueAtTime(1320, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.42);
      osc.start();
      osc.stop(ctx.currentTime + 0.42);
    } else {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(260, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    }
  } catch {
    // ignore audio block
  }
}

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

  // Rush Hour Auto-Stamp settings (ON by default for zero-tap counter speed)
  const [rushAutoMode, setRushAutoMode] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const rushAutoRef = useRef(true);
  const soundEnabledRef = useRef(true);
  const scanBusyRef = useRef(false);

  useEffect(() => {
    rushAutoRef.current = rushAutoMode;
  }, [rushAutoMode]);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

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
  const [flashOverlay, setFlashOverlay] = useState<{
    type: "success" | "reward" | "warn";
    headline: string;
    subtext: string;
  } | null>(null);
  const [banner, setBanner] = useState<{
    type: "success" | "redeem" | "warn" | "error";
    text: string;
  } | null>(null);

  // Load shops from Supabase + restore persistent shift & offline queue (PIN only entered once per day!)
  useEffect(() => {
    setIsOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    try {
      const rawQ = localStorage.getItem(OFFLINE_QUEUE_KEY);
      if (rawQ) setOfflineQueue(JSON.parse(rawQ) as QueuedAction[]);
      const rawSess = localStorage.getItem(SESSION_KEY);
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

  const showQuickFlash = useCallback(
    (type: "success" | "reward" | "warn", headline: string, subtext: string) => {
      setFlashOverlay({ type, headline, subtext });
      setTimeout(() => {
        setFlashOverlay((prev) => (prev?.headline === headline ? null : prev));
      }, 1700);
    },
    []
  );

  const lookupMember = useCallback(async (rawCode: string): Promise<MemberCard | null> => {
    const cleaned = rawCode.trim();
    if (!cleaned) return null;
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
        return null;
      }
      setActiveCard(data.card);
      setMemberInput(data.card.member_code);
      return data.card as MemberCard;
    } catch {
      setLookupError("Offline — enter the member code and tap Stamp to queue it.");
      return null;
    } finally {
      setLookupLoading(false);
    }
  }, []);

  const executeStampOrRedeem = useCallback(
    async (
      codeOverride: string,
      action: "stamp" | "redeem",
      knownCard?: MemberCard | null
    ) => {
      if (!session) return;
      const code = codeOverride.trim().toUpperCase();
      if (!code) {
        setLookupError("Scan a pass or type a Card ID first.");
        return;
      }

      const idempotencyKey = `${code}-${action}-${Date.now()}`;
      setSubmitting(true);
      setBanner(null);

      if (!navigator.onLine) {
        const item: QueuedAction = {
          id: idempotencyKey,
          memberCode: code,
          businessSlug: session.business.slug,
          action,
          createdAt: new Date().toISOString(),
        };
        setOfflineQueue((prev) => {
          const next = [...prev, item];
          try {
            localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(next));
          } catch {
            // ignore
          }
          return next;
        });
        if (soundEnabledRef.current) playScannerTone("stamp");
        showQuickFlash("success", "Queued Offline", `${code} will sync when signal returns`);
        setBanner({
          type: "warn",
          text: "No signal. Saved to offline queue — auto-syncs when back online.",
        });
        setRecentLogs((prev) => [
          {
            id: idempotencyKey,
            memberCode: code,
            firstName: knownCard?.first_name || code,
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
          if (soundEnabledRef.current) playScannerTone("warn");
          if (data.duplicate_window) {
            showQuickFlash("warn", "Already Stamped", "5-min anti-fraud window active");
          } else {
            showQuickFlash("warn", "Not Found", data.error || "Check card code");
          }
          setBanner({
            type: data.duplicate_window ? "warn" : "error",
            text: data.error || "Could not record stamp.",
          });
          return;
        }

        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
          navigator.vibrate(action === "redeem" || data.reward_ready ? [15, 40, 25] : 12);
        }

        if (soundEnabledRef.current) {
          playScannerTone(data.redeemed || data.reward_ready ? "reward" : "stamp");
        }

        setActiveCard((prev) =>
          prev && prev.member_code === data.member_code
            ? {
                ...prev,
                stamps: data.stamps,
                total_visits: prev.total_visits + (action === "stamp" ? 1 : 0),
                rewards_redeemed: prev.rewards_redeemed + (data.redeemed ? 1 : 0),
              }
            : {
                customer_id: data.member_code,
                member_code: data.member_code,
                first_name: data.first_name || data.member_code,
                stamps: data.stamps,
                total_visits: 1,
                rewards_redeemed: data.redeemed ? 1 : 0,
                business_name: data.business_name || session.business.name,
                business_slug: session.business.slug,
                reward_title: data.reward_title || session.business.reward_title,
                stamps_required: data.stamps_required || session.business.stamps_required,
              }
        );

        if (data.redeemed) {
          showQuickFlash("reward", "Reward Redeemed!", `${data.first_name} reset to 0/${data.stamps_required}`);
        } else if (data.reward_ready) {
          showQuickFlash("reward", `FULL CARD (${data.stamps}/${data.stamps_required})`, `Hand over: ${data.reward_title}`);
        } else {
          showQuickFlash(
            "success",
            `Stamped · ${data.stamps}/${data.stamps_required}`,
            `${data.first_name} · Ready for next customer`
          );
        }

        setBanner({
          type: data.redeemed ? "redeem" : "success",
          text: data.redeemed
            ? `Reward redeemed for ${data.first_name}! Card reset to 0/${data.stamps_required}.`
            : data.reward_ready
            ? `Full card! Hand over: ${data.reward_title} and tap Redeem below.`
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
    },
    [session, showQuickFlash]
  );

  // Continuous live camera QR loop (stays open in Rush Hour Auto-Stamp mode!)
  const startCamera = useCallback(
    async (modeOverride?: "environment" | "user") => {
      const targetFacing = modeOverride || facingMode;
      stopCamera();
      setCameraError("");

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: targetFacing }, width: { ideal: 640 } },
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

          const scanFrame = async () => {
            if (!videoRef.current || !canvasRef.current || !streamRef.current) return;
            const v = videoRef.current;
            const c = canvasRef.current;

            if (!scanBusyRef.current && v.readyState === v.HAVE_ENOUGH_DATA && v.videoWidth > 0) {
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
                  const isSameRecent =
                    decoded.data === lastScannedRef.current.code &&
                    now - lastScannedRef.current.at < 3500;

                  if (!isSameRecent) {
                    lastScannedRef.current = { code: decoded.data, at: now };
                    scanBusyRef.current = true;

                    if (rushAutoRef.current) {
                      // ZERO-TAP RUSH HOUR AUTO-STAMP: keep camera open continuously!
                      const card = await lookupMember(decoded.data);
                      if (card && card.stamps >= card.stamps_required) {
                        if (soundEnabledRef.current) playScannerTone("reward");
                        showQuickFlash(
                          "reward",
                          "REWARD READY!",
                          `${card.first_name} has ${card.stamps}/${card.stamps_required} — tap Redeem below`
                        );
                      } else {
                        await executeStampOrRedeem(
                          card?.member_code || decoded.data,
                          "stamp",
                          card
                        );
                      }
                      // Brief 1.6s cooldown before reading the next customer in line
                      setTimeout(() => {
                        scanBusyRef.current = false;
                      }, 1600);
                    } else {
                      // Manual mode: stop camera and let staff review before tapping Stamp
                      stopCamera();
                      await lookupMember(decoded.data);
                      scanBusyRef.current = false;
                      return;
                    }
                  }
                }
              }
            }

            if (streamRef.current) {
              rafRef.current = requestAnimationFrame(scanFrame);
            }
          };

          rafRef.current = requestAnimationFrame(scanFrame);
        });
      } catch {
        setCameraError(
          "Camera permission blocked or unavailable on this device. Type the member code (e.g. PR1-4092) below."
        );
        setCameraActive(false);
      }
    },
    [executeStampOrRedeem, facingMode, lookupMember, showQuickFlash, stopCamera]
  );

  const flipCamera = () => {
    const next = facingMode === "environment" ? "user" : "environment";
    setFacingMode(next);
    if (cameraActive) {
      startCamera(next);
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
        localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
      } catch {
        // ignore
      }
    } catch {
      setPinError("Network error verifying PIN.");
    } finally {
      setVerifyingPin(false);
    }
  };

  // PIN GATE SCREEN (Entered ONCE at start of shift — remembered all day!)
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
                  One-Time Shift Login
                </p>
                <h1 className="font-display text-2xl font-medium">Unlock Counter</h1>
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
                  Entered once per shift (stays unlocked all day). Pilot PIN:{" "}
                  <span className="text-zinc-200">1234</span>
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
          Stamply Counter Scanner · Rush Hour Auto-Stamp · Offline queue ready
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
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-zinc-300 hover:text-white min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Dashboard
        </Link>

        <div className="flex items-center gap-2.5">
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
            <span className="hidden sm:inline">{isOnline ? "Online" : "Offline"}</span>
            {offlineQueue.length > 0 && ` · Q${offlineQueue.length}`}
          </div>

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="p-2 border border-white/15 text-zinc-300 hover:text-white min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
            title={soundEnabled ? "Mute ding" : "Unmute ding"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              stopCamera();
              localStorage.removeItem(SESSION_KEY);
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

      <main className="max-w-md w-full mx-auto py-4 space-y-4 flex-1">
        <div className="text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
            {session.business.name} · {session.staffName}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-medium mt-0.5">
            {rushAutoMode ? "Rush Hour Auto-Stamp" : "Manual Scan & Confirm"}
          </h1>
        </div>

        {/* Rush Hour Auto-Stamp Switch */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border border-white/15 bg-[#191B1F]">
          <div className="flex items-center gap-2.5">
            <Zap
              className={`w-4 h-4 shrink-0 ${
                rushAutoMode ? "text-[var(--accent)]" : "text-zinc-500"
              }`}
              strokeWidth={1.75}
            />
            <div>
              <p className="text-xs font-medium text-white">
                Rush Hour Auto-Stamp (0 taps)
              </p>
              <p className="font-mono text-[10px] text-zinc-400">
                {rushAutoMode
                  ? "Camera stays ON · Flash pass → instant +1 stamp + ding"
                  : "Camera pauses on scan for manual confirmation"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRushAutoMode((m) => !m)}
            className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider border cursor-pointer shrink-0 transition-colors ${
              rushAutoMode
                ? "bg-[var(--accent)] border-[var(--accent)] text-white"
                : "bg-transparent border-white/25 text-zinc-300"
            }`}
          >
            {rushAutoMode ? "ON" : "OFF"}
          </button>
        </div>

        {/* Camera Viewport */}
        <div className="border border-white/15 bg-[#191B1F] p-5 space-y-4">
          {cameraActive ? (
            <div className="space-y-3">
              <div className="relative aspect-square max-w-[300px] mx-auto bg-black overflow-hidden border-2 border-[var(--accent)]">
                <video
                  ref={videoRef}
                  className={`w-full h-full object-cover ${
                    facingMode === "user" ? "scale-x-[-1]" : ""
                  }`}
                  playsInline
                  muted
                />
                <canvas ref={canvasRef} className="hidden" />
                <div className="pointer-events-none absolute inset-6 border-2 border-white/60" />

                {/* Instant Full-Frame Flash Confirmation Overlay */}
                <AnimatePresence>
                  {flashOverlay && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className={`absolute inset-0 flex flex-col items-center justify-center p-5 text-center ${
                        flashOverlay.type === "warn"
                          ? "bg-amber-600/95 text-white"
                          : "bg-[var(--success)]/95 text-white"
                      }`}
                    >
                      {flashOverlay.type === "warn" ? (
                        <AlertTriangle className="w-12 h-12 mb-2" strokeWidth={2} />
                      ) : flashOverlay.type === "reward" ? (
                        <Gift className="w-12 h-12 mb-2" strokeWidth={2} />
                      ) : (
                        <Check className="w-14 h-14 mb-2" strokeWidth={2.5} />
                      )}
                      <p className="font-display text-2xl font-semibold">
                        {flashOverlay.headline}
                      </p>
                      <p className="font-mono text-xs mt-1.5 opacity-95">
                        {flashOverlay.subtext}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <p className="absolute bottom-2 inset-x-0 text-center font-mono text-[10px] bg-black/75 py-1 text-zinc-200">
                  {rushAutoMode
                    ? "Hands-free ON — customer flashes QR to stamp"
                    : "Point at customer pass QR"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={flipCamera}
                  className="min-h-[48px] border border-white/25 bg-[#23262C] hover:bg-[#2C3038] text-xs font-mono uppercase tracking-wider text-zinc-100 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <SwitchCamera className="w-4 h-4" />
                  {facingMode === "environment" ? "Front Cam" : "Back Cam"}
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="min-h-[48px] border border-white/25 text-xs font-mono uppercase tracking-wider text-zinc-300 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CameraOff className="w-4 h-4" /> Pause Cam
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => startCamera()}
                className="w-full min-h-[58px] bg-white text-[var(--ink)] hover:bg-zinc-200 font-semibold text-base flex items-center justify-center gap-2.5 cursor-pointer transition-colors"
              >
                <Camera className="w-5 h-5" strokeWidth={1.75} />
                Start Continuous Counter Scanner
              </button>
              <button
                type="button"
                onClick={() => {
                  setFacingMode("user");
                  startCamera("user");
                }}
                className="w-full min-h-[44px] border border-white/20 text-xs font-mono text-zinc-300 hover:text-white flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <SwitchCamera className="w-3.5 h-3.5" /> Counter Stand Mode (Front Camera Facing Customer)
              </button>
            </div>
          )}

          {cameraError && (
            <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 p-3">
              {cameraError}
            </p>
          )}

          {/* Active Member Card Panel (shows live details + Redeem button when full) */}
          {activeCard && (
            <div className="border border-white/20 bg-[var(--night)] p-4 space-y-3.5">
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

              {isRewardReady ? (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  disabled={submitting}
                  onClick={() =>
                    executeStampOrRedeem(activeCard.member_code, "redeem", activeCard)
                  }
                  className="w-full min-h-[56px] bg-[var(--success)] hover:opacity-95 text-[var(--chalk)] font-medium text-base flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Gift className="w-5 h-5" strokeWidth={1.75} />
                  {submitting ? "Redeeming…" : `Hand Over Reward & Redeem`}
                </motion.button>
              ) : (
                !rushAutoMode && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    disabled={submitting}
                    onClick={() =>
                      executeStampOrRedeem(activeCard.member_code, "stamp", activeCard)
                    }
                    className="w-full min-h-[56px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] font-medium text-base flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Stamp className="w-5 h-5" strokeWidth={1.75} />
                    {submitting ? "Stamping…" : "Add 1 Stamp"}
                  </motion.button>
                )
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

          {/* Manual Card ID Fallback */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const card = await lookupMember(memberInput);
              if (card && rushAutoMode && card.stamps < card.stamps_required) {
                await executeStampOrRedeem(card.member_code, "stamp", card);
              }
            }}
            className="space-y-2 pt-3 border-t border-white/10"
          >
            <label className="block font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              Manual Card ID fallback
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={memberInput}
                onChange={(e) => setMemberInput(e.target.value.toUpperCase())}
                placeholder="PR1-4092"
                className="flex-1 min-h-[46px] px-3.5 bg-[var(--night)] border border-white/20 font-mono text-sm uppercase text-[var(--chalk)] tracking-widest focus:outline-none focus:border-[var(--accent)]"
              />
              <button
                type="submit"
                disabled={lookupLoading || !memberInput.trim()}
                className="min-h-[46px] px-4 border border-white/25 bg-[#23262C] hover:bg-[#2C3038] text-xs font-medium inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                {lookupLoading ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Search className="w-3.5 h-3.5" />
                )}
                {rushAutoMode ? "Stamp" : "Find"}
              </button>
            </div>
            {lookupError && (
              <p className="text-xs text-[#FF8A7A] pt-1">{lookupError}</p>
            )}
          </form>
        </div>

        {/* Last 10 Stamps Shift Feed */}
        <div className="border border-white/10 bg-[#191B1F] p-4">
          <div className="flex items-center justify-between mb-2.5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400 inline-flex items-center gap-1.5">
              <QrCode className="w-3.5 h-3.5" /> Shift Feed (Last 10)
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
              Prop a phone or tablet on the counter, tap Start Continuous Counter Scanner, and customers just flash their pass.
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
        Stays unlocked all shift · 0-tap Rush Hour Auto-Stamp · 5-min anti-fraud guard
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
