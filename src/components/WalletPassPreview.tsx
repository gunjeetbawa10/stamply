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
import { Check, Coffee, QrCode, RotateCcw, Stamp } from "lucide-react";

interface WalletPassPreviewProps {
  businessName?: string;
  rewardTitle?: string;
  totalStamps?: number;
  headerBg?: string;
  accentColor?: string;
  cardBg?: string;
  logoUrl?: string;
  photoUrl?: string;
  darkMode?: boolean;
  interactive?: boolean;
}

export function WalletPassPreview({
  businessName = "Mill & Bean Coffee",
  rewardTitle = "One free coffee on the house",
  totalStamps = 8,
  headerBg = "#17181B",
  accentColor = "#D9432F",
  cardBg = "#FBF8F2",
  logoUrl,
  photoUrl,
  darkMode = false,
  interactive = true,
}: WalletPassPreviewProps) {
  const [walletType, setWalletType] = useState<"apple" | "google">("apple");
  const [stamps, setStamps] = useState(5);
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
    if (reduced) return;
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

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-[360px] mx-auto">
      {interactive && (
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

      {/* 3D Tiltable flat printed-card style wallet pass */}
      <motion.div
        onMouseMove={handlePointerMove}
        onMouseLeave={handlePointerLeave}
        style={
          reduced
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
        className={`relative w-full border-2 border-[var(--ink)] text-[var(--ink)] shadow-[10px_10px_0px_#17181B] ${
          walletType === "apple" ? "rounded-2xl" : "rounded-lg"
        } overflow-hidden`}
      >
        {!reduced && (
          <motion.div
            aria-hidden="true"
            style={{ x: sheenX }}
            className="pointer-events-none absolute -inset-y-10 left-1/2 w-14 -rotate-12 bg-white/10 z-20"
          />
        )}

        {/* Top Header Band */}
        <div
          style={{ backgroundColor: headerBg }}
          className="text-[var(--chalk)] px-5 py-4 flex items-center justify-between gap-3 border-b border-[var(--ink)]"
        >
          <div className="flex items-center gap-3 min-w-0">
            {logoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoUrl}
                alt={`${businessName} logo`}
                className="w-10 h-10 object-cover rounded-md border border-white/25 bg-white shrink-0"
              />
            )}
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-300/80 font-mono">
                {walletType === "apple" ? "Apple Wallet Pass" : "Google Wallet Pass"}
              </p>
              <h3 className="font-display text-xl font-medium tracking-tight mt-0.5 leading-snug truncate">
                {businessName || "Your Shop Name"}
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

        {/* Optional Cover Photo Strip */}
        {photoUrl && (
          <div className="w-full h-24 overflow-hidden border-b border-[var(--rule)] bg-[var(--paper)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoUrl}
              alt={`${businessName} cover`}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Stamp Grid */}
        <div className="relative px-5 py-5" style={{ backgroundColor: cardBg }}>
          <div className="grid grid-cols-4 gap-3">
            {Array.from({ length: totalStamps }).map((_, idx) => {
              const filled = idx < stamps;
              return (
                <div
                  key={idx}
                  style={{
                    borderColor: filled ? accentColor : "var(--rule)",
                  }}
                  className={`aspect-square rounded-full border flex items-center justify-center relative ${
                    filled ? "bg-[var(--paper)]" : "bg-transparent"
                  }`}
                >
                  <AnimatePresence mode="wait">
                    {filled ? (
                      <motion.div
                        key="stamped"
                        initial={
                          reduced
                            ? { scale: 1, opacity: 1, rotate: -6 }
                            : { scale: 1.65, opacity: 0, rotate: -14 }
                        }
                        animate={{ scale: 1, opacity: 1, rotate: -6 }}
                        exit={{ scale: 0.7, opacity: 0 }}
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 18,
                        }}
                        style={{ borderColor: accentColor, color: accentColor }}
                        className="w-full h-full rounded-full border-2 flex items-center justify-center"
                      >
                        <Coffee className="w-5 h-5" strokeWidth={1.5} />
                      </motion.div>
                    ) : (
                      <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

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
            className="mt-5 pt-4 border-t border-[var(--rule)] flex items-center justify-between gap-3"
          >
            <div>
              <p className="text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)] font-mono">
                Reward
              </p>
              <p className="text-sm font-medium text-[var(--ink)]">{rewardTitle}</p>
            </div>
            {isRewardReady ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--success)] text-[var(--chalk)] text-xs font-medium shrink-0">
                <Check className="w-3.5 h-3.5" strokeWidth={2} /> Ready
              </span>
            ) : (
              <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums shrink-0">
                {totalStamps - stamps} left
              </span>
            )}
          </div>
        </div>

        {/* Barcode Footer */}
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
      </motion.div>

      {interactive && (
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
