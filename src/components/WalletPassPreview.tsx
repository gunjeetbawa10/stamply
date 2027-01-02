"use client";

import { useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Check,
  Coffee,
  Croissant,
  Leaf,
  QrCode,
  RotateCcw,
  Scissors,
  Stamp,
  Star,
} from "lucide-react";

export type CardDesignStyle =
  | "classic"
  | "ticket"
  | "awning"
  | "ledger"
  | "seal"
  | "split"
  | "botanical"
  | "poster"
  | "airmail"
  | "barber"
  | "bakery"
  | "monolith";

export interface WalletPassPreviewProps {
  businessName?: string;
  rewardTitle?: string;
  totalStamps?: number;
  headerBg?: string;
  accentColor?: string;
  cardBg?: string;
  designStyle?: CardDesignStyle;
  logoUrl?: string;
  photoUrl?: string;
  darkMode?: boolean;
  interactive?: boolean;
  compact?: boolean;
  initialStamps?: number;
}

export function WalletPassPreview({
  businessName = "Mill & Bean Coffee",
  rewardTitle = "One free coffee on the house",
  totalStamps = 8,
  headerBg = "#17181B",
  accentColor = "#D9432F",
  cardBg = "#FBF8F2",
  designStyle = "classic",
  logoUrl,
  photoUrl,
  darkMode = false,
  interactive = true,
  compact = false,
  initialStamps = 5,
}: WalletPassPreviewProps) {
  const [walletType, setWalletType] = useState<"apple" | "google">("apple");
  const [stamps, setStamps] = useState(Math.min(initialStamps, totalStamps));
  const [justUnlocked, setJustUnlocked] = useState(false);
  const reduced = useReducedMotion();

  const isRewardReady = stamps >= totalStamps;

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), {
    stiffness: 260,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 260,
    damping: 22,
  });
  const sheenX = useSpring(useTransform(mouseX, [-0.5, 0.5], [-120, 120]), {
    stiffness: 200,
    damping: 26,
  });

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || compact) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(px);
    mouseY.set(py);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleStamp = () => {
    if (stamps < totalStamps) {
      const next = stamps + 1;
      setStamps(next);
      if (next >= totalStamps) {
        setJustUnlocked(true);
        setTimeout(() => setJustUnlocked(false), 600);
      }
    }
  };

  const handleReset = () => {
    setStamps(0);
    setJustUnlocked(false);
  };

  const stampShapeClass =
    designStyle === "ledger" || designStyle === "poster" || designStyle === "airmail"
      ? "rounded-none"
      : designStyle === "awning" || designStyle === "split" || designStyle === "bakery"
      ? "rounded-lg"
      : "rounded-full";

  const isMonolith = designStyle === "monolith";

  const cardRadiusClass =
    designStyle === "ledger" || designStyle === "poster" || designStyle === "seal"
      ? "rounded-none"
      : designStyle === "ticket"
      ? "rounded-md"
      : walletType === "apple"
      ? "rounded-2xl"
      : "rounded-lg";

  const displayName = businessName || "Your Shop Name";

  return (
    <div
      className={`flex flex-col items-center gap-4 w-full ${
        compact ? "max-w-full" : "max-w-[370px]"
      } mx-auto`}
    >
      {interactive && !compact && (
        <div
          className={`inline-flex p-1 border ${
            darkMode
              ? "bg-[#1C1D21] border-white/10"
              : "bg-[var(--surface)] border-[var(--ink)]"
          }`}
        >
          <button
            type="button"
            onClick={() => setWalletType("apple")}
            className={`px-3.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
              walletType === "apple"
                ? "bg-[var(--ink)] text-[var(--chalk)]"
                : darkMode
                ? "text-zinc-400 hover:text-[var(--chalk)]"
                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            Apple Wallet
          </button>
          <button
            type="button"
            onClick={() => setWalletType("google")}
            className={`px-3.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
              walletType === "google"
                ? "bg-[var(--ink)] text-[var(--chalk)]"
                : darkMode
                ? "text-zinc-400 hover:text-[var(--chalk)]"
                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            Google Wallet
          </button>
        </div>
      )}

      {/* STRUCTURALLY UNIQUE CARD BODY */}
      <motion.div
        onMouseMove={handlePointerMove}
        onMouseLeave={handlePointerLeave}
        style={
          reduced || compact
            ? { backgroundColor: cardBg }
            : {
                rotateX,
                rotateY,
                transformPerspective: 900,
                backgroundColor: cardBg,
              }
        }
        animate={
          justUnlocked && !reduced
            ? { x: [0, -4, 4, -3, 3, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.35 }}
        className={`relative w-full border-2 border-[var(--ink)] text-[var(--ink)] ${
          compact ? "" : "shadow-[10px_10px_0px_#17181B]"
        } ${cardRadiusClass} overflow-hidden`}
      >
        {/* Flat sheen band on tilt */}
        {!reduced && !compact && (
          <motion.div
            aria-hidden="true"
            style={{ x: sheenX }}
            className="pointer-events-none absolute -inset-y-10 left-1/2 w-14 -rotate-12 bg-white/10 z-20"
          />
        )}

        {/* --- DESIGN-SPECIFIC HEADERS --- */}

        {/* 1. AWNING: Parisian café stripes + scalloped SVG trim */}
        {designStyle === "awning" && (
          <div className="relative">
            <div
              className="h-5 w-full border-b border-[var(--ink)]"
              style={{
                backgroundImage: `repeating-linear-gradient(90deg, ${headerBg} 0px, ${headerBg} 18px, ${cardBg} 18px, ${cardBg} 36px)`,
              }}
            />
            <div className="px-4 py-3.5 flex items-center justify-between border-b border-[var(--rule)]">
              <div className="flex items-center gap-2.5 min-w-0">
                {logoUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt={`${displayName} logo`}
                    className="w-9 h-9 object-cover rounded-full border border-[var(--ink)] bg-white shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <p
                    className="font-mono text-[9px] uppercase tracking-[0.18em]"
                    style={{ color: accentColor }}
                  >
                    CAFÉ COLLECTIVE
                  </p>
                  <h3 className="font-display text-lg font-semibold leading-tight truncate">
                    {displayName}
                  </h3>
                </div>
              </div>
              <span
                style={{ backgroundColor: headerBg }}
                className="px-2.5 py-1 text-[var(--chalk)] font-mono text-xs font-semibold tabular-nums shrink-0"
              >
                {stamps}/{totalStamps}
              </span>
            </div>
          </div>
        )}

        {/* 2. TICKET: Vintage notched cinema/roastery stub */}
        {designStyle === "ticket" && (
          <div
            style={{ backgroundColor: headerBg }}
            className="relative px-5 py-4 text-[var(--chalk)] border-b-2 border-dashed border-[var(--chalk)]/40"
          >
            {/* Side punch notches */}
            <span
              aria-hidden="true"
              className="absolute -left-2.5 -bottom-2.5 w-5 h-5 rounded-full bg-[var(--paper)] border-2 border-[var(--ink)] z-10"
            />
            <span
              aria-hidden="true"
              className="absolute -right-2.5 -bottom-2.5 w-5 h-5 rounded-full bg-[var(--paper)] border-2 border-[var(--ink)] z-10"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] opacity-75">
                  ADMIT REGULAR · NO. 04092
                </p>
                <h3 className="font-display text-xl font-medium tracking-tight truncate mt-0.5">
                  {displayName}
                </h3>
              </div>
              <div
                style={{ borderColor: accentColor, color: accentColor }}
                className="border-2 px-2 py-0.5 font-mono text-xs font-bold -rotate-6 shrink-0 bg-[var(--chalk)]"
              >
                {stamps}/{totalStamps}
              </div>
            </div>
          </div>
        )}

        {/* 3. LEDGER: Swiss architectural index card */}
        {designStyle === "ledger" && (
          <div className="grid grid-cols-12 border-b-2 border-[var(--ink)]">
            <div className="col-span-8 p-4 border-r-2 border-[var(--ink)] min-w-0">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
                INDEX · MEMBER CARD
              </p>
              <h3 className="font-display text-xl font-semibold tracking-tight truncate mt-1">
                {displayName}
              </h3>
            </div>
            <div
              style={{ backgroundColor: headerBg }}
              className="col-span-4 p-3 text-[var(--chalk)] flex flex-col items-center justify-center"
            >
              <span className="font-mono text-2xl font-bold leading-none tabular-nums">
                {String(stamps).padStart(2, "0")}
              </span>
              <span className="font-mono text-[9px] opacity-70 mt-0.5">
                OF {String(totalStamps).padStart(2, "0")}
              </span>
            </div>
          </div>
        )}

        {/* 4. SEAL: Double-framed archival certificate */}
        {designStyle === "seal" && (
          <div className="p-3 pb-0">
            <div
              style={{ borderColor: headerBg }}
              className="border border-dashed px-4 py-3 text-center relative"
            >
              <span className="absolute top-0.5 left-1.5 font-mono text-[10px] opacity-50">+</span>
              <span className="absolute top-0.5 right-1.5 font-mono text-[10px] opacity-50">+</span>
              <p
                style={{ color: accentColor }}
                className="font-mono text-[9px] uppercase tracking-[0.24em] font-semibold"
              >
                ARCHIVAL LOYALTY SEAL
              </p>
              <h3 className="font-display text-xl italic font-medium mt-0.5 truncate">
                {displayName}
              </h3>
              <p className="font-mono text-[10px] text-[var(--ink-muted)] mt-0.5">
                {stamps} OF {totalStamps} COLLECTED
              </p>
            </div>
          </div>
        )}

        {/* 5. SPLIT: Asymmetric 2-tone boutique block */}
        {designStyle === "split" && (
          <div className="grid grid-cols-12 border-b border-[var(--ink)]">
            <div
              style={{ backgroundColor: headerBg }}
              className="col-span-9 px-4 py-4 text-[var(--chalk)] flex items-center gap-2.5 min-w-0"
            >
              {logoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt={`${displayName} logo`}
                  className="w-8 h-8 rounded-full object-cover border border-white/30 bg-white shrink-0"
                />
              )}
              <div className="min-w-0">
                <p className="font-mono text-[9px] uppercase tracking-widest opacity-70">
                  VIP PASS
                </p>
                <h3 className="font-display text-lg font-medium truncate">
                  {displayName}
                </h3>
              </div>
            </div>
            <div
              style={{ backgroundColor: accentColor }}
              className="col-span-3 text-[var(--chalk)] flex flex-col items-center justify-center font-mono"
            >
              <span className="text-lg font-bold tabular-nums">{stamps}</span>
              <span className="text-[9px] uppercase">/{totalStamps}</span>
            </div>
          </div>
        )}

        {/* 6. BOTANICAL: Minimal studio corner sprigs */}
        {designStyle === "botanical" && (
          <div className="px-5 pt-4 pb-3 border-b border-[var(--rule)] flex items-center justify-between relative">
            <svg
              aria-hidden="true"
              viewBox="0 0 40 40"
              className="w-6 h-6 shrink-0"
              fill="none"
            >
              <path
                d="M6 34C10 18 20 10 34 6C28 20 20 28 6 34Z"
                stroke={accentColor}
                strokeWidth="2"
              />
              <path d="M6 34L22 18" stroke={headerBg} strokeWidth="1.5" />
            </svg>
            <div className="text-center px-2 min-w-0">
              <h3 className="font-display text-xl font-medium truncate">
                {displayName}
              </h3>
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
                BOTANICAL MEMBER · {stamps}/{totalStamps}
              </p>
            </div>
            <svg
              aria-hidden="true"
              viewBox="0 0 40 40"
              className="w-6 h-6 shrink-0 -scale-x-100"
              fill="none"
            >
              <path
                d="M6 34C10 18 20 10 34 6C28 20 20 28 6 34Z"
                stroke={accentColor}
                strokeWidth="2"
              />
              <path d="M6 34L22 18" stroke={headerBg} strokeWidth="1.5" />
            </svg>
          </div>
        )}

        {/* 7. POSTER: Brutalist oversized typographic cover */}
        {designStyle === "poster" && (
          <div
            style={{ backgroundColor: headerBg }}
            className="px-5 py-5 text-[var(--chalk)] border-b-2 border-[var(--ink)]"
          >
            <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] opacity-75 mb-1.5">
              <span>HOUSE CARD</span>
              <span>
                {stamps}/{totalStamps} STAMPS
              </span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] leading-[0.95] uppercase truncate">
              {displayName}
            </h3>
          </div>
        )}

        {/* 8. CLASSIC: Default Stamp & Ink header */}
        {designStyle === "classic" && (
          <div
            style={{ backgroundColor: headerBg }}
            className="text-[var(--chalk)] px-5 py-4 flex items-center justify-between gap-3 border-b border-[var(--ink)]"
          >
            <div className="flex items-center gap-3 min-w-0">
              {logoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt={`${displayName} logo`}
                  className="w-10 h-10 object-cover rounded-md border border-white/25 bg-white shrink-0"
                />
              )}
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-300/80 font-mono">
                  {walletType === "apple" ? "Apple Wallet Pass" : "Google Wallet Pass"}
                </p>
                <h3 className="font-display text-xl font-medium tracking-tight mt-0.5 leading-snug truncate">
                  {displayName}
                </h3>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-300/80 font-mono">
                Stamps
              </p>
              <p className="font-mono text-xl font-semibold tabular-nums text-[var(--chalk)]">
                {stamps}
                <span className="opacity-60">/{totalStamps}</span>
              </p>
            </div>
          </div>
        )}

        {/* 9. AIRMAIL: Royal postal stripe border + postage corner box */}
        {designStyle === "airmail" && (
          <div className="border-b-2 border-[var(--ink)]">
            <div
              className="h-2.5 w-full"
              style={{
                backgroundImage: `repeating-linear-gradient(-45deg, ${accentColor} 0px, ${accentColor} 10px, #FBF8F2 10px, #FBF8F2 18px, ${headerBg} 18px, ${headerBg} 28px, #FBF8F2 28px, #FBF8F2 36px)`,
              }}
            />
            <div className="px-5 py-3.5 flex items-center justify-between gap-3 bg-[#FBF8F2]">
              <div className="min-w-0">
                <span
                  style={{ borderColor: accentColor, color: accentColor }}
                  className="inline-block border px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.18em]"
                >
                  PAR AVION · FIRST CLASS
                </span>
                <h3 className="font-display text-xl font-semibold tracking-tight mt-1 truncate text-[var(--ink)]">
                  {displayName}
                </h3>
              </div>
              <div
                style={{ borderColor: headerBg }}
                className="w-12 h-12 border-2 border-dashed flex flex-col items-center justify-center shrink-0 font-mono"
              >
                <span className="text-sm font-bold leading-none text-[var(--ink)]">
                  {stamps}/{totalStamps}
                </span>
                <span className="text-[8px] uppercase text-[var(--ink-muted)] mt-0.5">
                  POST
                </span>
              </div>
            </div>
          </div>
        )}

        {/* 10. BARBER: Heritage vertical spine ribbon + razor nameplate */}
        {designStyle === "barber" && (
          <div
            style={{ backgroundColor: headerBg }}
            className="flex border-b-2 border-[var(--ink)] text-[var(--chalk)]"
          >
            <div
              className="w-3.5 shrink-0 border-r border-white/20"
              style={{
                backgroundImage: `repeating-linear-gradient(-35deg, ${accentColor} 0px, ${accentColor} 8px, #FBF8F2 8px, #FBF8F2 14px, #17181B 14px, #17181B 22px)`,
              }}
            />
            <div className="flex-1 px-4 py-4 flex items-center justify-between gap-2 min-w-0">
              <div className="min-w-0">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-300/80">
                  CHAIR CLUB · EST. LOCAL
                </p>
                <h3 className="font-display text-xl italic font-medium truncate mt-0.5">
                  {displayName}
                </h3>
              </div>
              <div className="px-2.5 py-1 border border-white/30 font-mono text-xs tabular-nums shrink-0">
                {stamps}/{totalStamps}
              </div>
            </div>
          </div>
        )}

        {/* 11. BAKERY: Stitched warm kraft card + batch tag */}
        {designStyle === "bakery" && (
          <div
            style={{ backgroundColor: "#EFE5D5" }}
            className="px-4 py-3.5 border-b-2 border-dashed border-[#8B5E3C]"
          >
            <div className="border border-dashed border-[#8B5E3C]/70 px-3.5 py-2.5 flex items-center justify-between gap-2 bg-[#F8F2E7]">
              <div className="min-w-0">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#8B5E3C]">
                  FRESH BATCH · COUNTER CARD
                </p>
                <h3 className="font-display text-xl font-medium truncate text-[#2B1D12]">
                  {displayName}
                </h3>
              </div>
              <span
                style={{ backgroundColor: accentColor }}
                className="px-2 py-1 text-[var(--chalk)] font-mono text-xs font-bold tabular-nums shrink-0"
              >
                {stamps}/{totalStamps}
              </span>
            </div>
          </div>
        )}

        {/* 12. MONOLITH: Ultra-luxe matte obsidian architectural card */}
        {designStyle === "monolith" && (
          <div className="bg-[#121316] text-[#F4EFE6] px-5 py-4 border-b border-white/15 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-zinc-400">
                PRIVATE EDITION · NO. 001
              </p>
              <h3 className="font-display text-xl font-medium tracking-tight mt-0.5 truncate">
                {displayName}
              </h3>
            </div>
            <div className="text-right shrink-0">
              <span
                style={{ color: accentColor }}
                className="font-mono text-xl font-bold tabular-nums"
              >
                {String(stamps).padStart(2, "0")}
              </span>
              <span className="font-mono text-xs text-zinc-500">
                /{String(totalStamps).padStart(2, "0")}
              </span>
            </div>
          </div>
        )}

        {/* Optional Cover Photo Strip */}
        {photoUrl && (
          <div className="w-full h-24 overflow-hidden border-b border-[var(--rule)] bg-[var(--paper)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoUrl}
              alt={`${displayName} cover`}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Stamp Grid (adapts to designStyle!) */}
        <div
          className={`relative ${compact ? "px-4 py-4" : "px-5 py-5"}`}
          style={{
            backgroundColor: isMonolith
              ? "#121316"
              : designStyle === "bakery"
              ? "#F6EFE2"
              : cardBg,
          }}
        >
          {/* Progress pill for Split style */}
          {designStyle === "split" && (
            <div className="mb-3.5 w-full h-2 bg-[var(--rule)] overflow-hidden rounded-full">
              <div
                style={{
                  width: `${Math.round((stamps / totalStamps) * 100)}%`,
                  backgroundColor: accentColor,
                }}
                className="h-full transition-all duration-300"
              />
            </div>
          )}

          <div
            className={`grid grid-cols-4 ${
              designStyle === "ledger" ? "gap-0 border-t border-l border-[var(--ink)]" : compact ? "gap-2" : "gap-3"
            }`}
          >
            {Array.from({ length: Math.min(compact ? 8 : totalStamps, totalStamps) }).map(
              (_, idx) => {
                const filled = idx < stamps;
                return (
                  <div
                    key={idx}
                    style={{
                      borderColor:
                        designStyle === "ledger"
                          ? "var(--ink)"
                          : isMonolith
                          ? filled
                            ? accentColor
                            : "rgba(244,239,230,0.22)"
                          : filled
                          ? accentColor
                          : "var(--rule)",
                      backgroundColor:
                        (designStyle === "poster" || isMonolith) && filled
                          ? accentColor
                          : filled
                          ? "var(--paper)"
                          : "transparent",
                    }}
                    className={`aspect-square ${
                      designStyle === "ledger"
                        ? "border-r border-b"
                        : "border"
                    } ${stampShapeClass} flex items-center justify-center relative`}
                  >
                    <AnimatePresence mode="wait">
                      {filled ? (
                        <motion.div
                          key="stamped"
                          initial={
                            reduced
                              ? { scale: 1, opacity: 1, rotate: -6 }
                              : { scale: 1.55, opacity: 0, rotate: -14 }
                          }
                          animate={{
                            scale: 1,
                            opacity: 1,
                            rotate: designStyle === "ledger" || designStyle === "poster" ? 0 : -6,
                          }}
                          exit={{ scale: 0.7, opacity: 0 }}
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 18,
                          }}
                          style={{
                            borderColor: accentColor,
                            color:
                              designStyle === "poster" || isMonolith
                                ? "#FBF8F2"
                                : accentColor,
                          }}
                          className={`w-full h-full ${stampShapeClass} ${
                            designStyle === "ledger" ||
                            designStyle === "poster" ||
                            isMonolith
                              ? ""
                              : "border-2"
                          } flex items-center justify-center`}
                        >
                          {designStyle === "ticket" ? (
                            <Star
                              className={compact ? "w-3.5 h-3.5" : "w-5 h-5"}
                              strokeWidth={1.75}
                            />
                          ) : designStyle === "poster" || isMonolith ? (
                            <Check
                              className={compact ? "w-3.5 h-3.5" : "w-5 h-5"}
                              strokeWidth={2.5}
                            />
                          ) : designStyle === "botanical" ? (
                            <Leaf
                              className={compact ? "w-3.5 h-3.5" : "w-4 h-4"}
                              strokeWidth={1.6}
                            />
                          ) : designStyle === "barber" ? (
                            <Scissors
                              className={compact ? "w-3.5 h-3.5" : "w-4 h-4"}
                              strokeWidth={1.75}
                            />
                          ) : designStyle === "bakery" ? (
                            <Croissant
                              className={compact ? "w-3.5 h-3.5" : "w-4 h-4"}
                              strokeWidth={1.6}
                            />
                          ) : designStyle === "airmail" ? (
                            <Stamp
                              className={compact ? "w-3.5 h-3.5" : "w-4 h-4"}
                              strokeWidth={1.75}
                            />
                          ) : (
                            <Coffee
                              className={compact ? "w-3.5 h-3.5" : "w-5 h-5"}
                              strokeWidth={1.6}
                            />
                          )}
                        </motion.div>
                      ) : (
                        <span
                          className={`font-mono text-[10px] tabular-nums ${
                            isMonolith ? "text-zinc-500" : "text-[var(--ink-muted)]"
                          }`}
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }
            )}
          </div>

          {!compact && (
            <>
              <AnimatePresence>
                {isRewardReady && (
                  <motion.div
                    initial={
                      reduced
                        ? { opacity: 1, scale: 1, rotate: -8 }
                        : { opacity: 0, scale: 2, rotate: -18 }
                    }
                    animate={{ opacity: 1, scale: 1, rotate: -8 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ type: "spring", stiffness: 440, damping: 20 }}
                    className="pointer-events-none absolute inset-0 flex items-center justify-center z-10"
                  >
                    <div
                      style={{ borderColor: accentColor, color: accentColor }}
                      className="px-4 py-2 border-4 bg-[var(--paper)]/95 font-mono text-xs font-extrabold uppercase tracking-[0.16em] shadow-sm"
                    >
                      Reward unlocked
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div
                aria-live="polite"
                className={`mt-5 pt-4 border-t flex items-center justify-between gap-3 ${
                  isMonolith ? "border-white/15" : "border-[var(--rule)]"
                }`}
              >
                <div>
                  <p
                    className={`text-[10px] uppercase tracking-[0.12em] font-mono ${
                      isMonolith ? "text-zinc-400" : "text-[var(--ink-muted)]"
                    }`}
                  >
                    Reward
                  </p>
                  <p
                    className={`text-sm font-medium ${
                      isMonolith ? "text-[#F4EFE6]" : "text-[var(--ink)]"
                    }`}
                  >
                    {rewardTitle}
                  </p>
                </div>
                {isRewardReady ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--success)] text-[var(--chalk)] text-xs font-medium shrink-0">
                    <Check className="w-3.5 h-3.5" strokeWidth={2} /> Ready
                  </span>
                ) : (
                  <span
                    className={`font-mono text-xs tabular-nums shrink-0 ${
                      isMonolith ? "text-zinc-400" : "text-[var(--ink-muted)]"
                    }`}
                  >
                    {totalStamps - stamps} left
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {/* Barcode Footer (hidden in compact picker thumbnails for crispness) */}
        {!compact && (
          <div className="px-5 py-3.5 bg-[var(--paper)] border-t border-[var(--rule)] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <QrCode className="w-9 h-9 text-[var(--ink)]" strokeWidth={1.5} />
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-[var(--ink-muted)]">
                  Card ID
                </p>
                <p className="font-mono text-xs font-semibold text-[var(--ink)] tabular-nums">
                  PR1-4092
                </p>
              </div>
            </div>
            <p className="text-[11px] text-[var(--ink-muted)]">No app required</p>
          </div>
        )}
      </motion.div>

      {interactive && !compact && (
        <div className="flex items-center gap-2.5 w-full">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96, y: 1 }}
            transition={{ duration: 0.12 }}
            onClick={handleStamp}
            disabled={isRewardReady}
            style={{ backgroundColor: accentColor }}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-[var(--chalk)] text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {isRewardReady ? (
              <>
                <Check className="w-4 h-4" strokeWidth={2} /> Reward unlocked
              </>
            ) : (
              <>
                <Stamp className="w-4 h-4" strokeWidth={1.5} /> Tap to stamp. Go on.
              </>
            )}
          </motion.button>
          <button
            type="button"
            onClick={handleReset}
            className={`inline-flex items-center justify-center w-11 h-11 border transition-colors cursor-pointer ${
              darkMode
                ? "border-white/15 text-zinc-300 hover:bg-white/5"
                : "border-[var(--ink)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--chalk)]"
            }`}
            aria-label="Reset card stamps"
            title="Reset stamps"
          >
            <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      )}
    </div>
  );
}
