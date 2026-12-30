"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Coffee, QrCode, RotateCcw, Stamp } from "lucide-react";

interface WalletPassPreviewProps {
  businessName?: string;
  rewardTitle?: string;
  totalStamps?: number;
  darkMode?: boolean;
  interactive?: boolean;
}

export function WalletPassPreview({
  businessName = "Mill & Bean Coffee",
  rewardTitle = "One free coffee on the house",
  totalStamps = 8,
  darkMode = false,
  interactive = true,
}: WalletPassPreviewProps) {
  const [walletType, setWalletType] = useState<"apple" | "google">("apple");
  const [stamps, setStamps] = useState(5);

  const isRewardReady = stamps >= totalStamps;

  const handleStamp = () => {
    if (stamps < totalStamps) {
      setStamps((prev) => prev + 1);
    }
  };

  const handleReset = () => {
    setStamps(0);
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-[360px] mx-auto">
      {interactive && (
        <div
          className={`inline-flex p-1 border rounded-sm ${
            darkMode
              ? "bg-[#1C1D21] border-white/10"
              : "bg-[var(--surface)] border-[var(--rule)]"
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

      {/* Flat printed-card style wallet pass (zero gradients) */}
      <div
        className={`w-full border border-[var(--ink)] bg-[var(--surface)] text-[var(--ink)] ${
          walletType === "apple" ? "rounded-2xl" : "rounded-lg"
        } overflow-hidden`}
      >
        {/* Top dark ink band */}
        <div className="bg-[var(--ink)] text-[var(--chalk)] px-5 py-4 flex items-start justify-between border-b border-[var(--ink)]">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-400 font-mono">
              {walletType === "apple" ? "Apple Wallet Pass" : "Google Wallet Pass"}
            </p>
            <h3 className="font-display text-xl font-medium tracking-tight mt-0.5 leading-snug">
              {businessName}
            </h3>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-400 font-mono">
              Stamps
            </p>
            <p className="font-mono text-xl font-semibold tabular-nums text-[var(--chalk)]">
              {stamps}
              <span className="text-zinc-500">/{totalStamps}</span>
            </p>
          </div>
        </div>

        {/* Stamp Grid */}
        <div className="px-5 py-6 bg-[var(--surface)]">
          <div className="grid grid-cols-4 gap-3">
            {Array.from({ length: totalStamps }).map((_, idx) => {
              const filled = idx < stamps;
              return (
                <div
                  key={idx}
                  className={`aspect-square rounded-full border flex items-center justify-center relative ${
                    filled
                      ? "border-[var(--accent)] bg-[var(--paper)]"
                      : "border-[var(--rule)] bg-transparent"
                  }`}
                >
                  <AnimatePresence mode="wait">
                    {filled ? (
                      <motion.div
                        key="stamped"
                        initial={{ scale: 1.5, opacity: 0, rotate: -14 }}
                        animate={{ scale: 1, opacity: 1, rotate: -4 }}
                        exit={{ scale: 0.7, opacity: 0 }}
                        transition={{ duration: 0.18, ease: [0.2, 0.9, 0.3, 1] }}
                        className="w-full h-full rounded-full border-2 border-[var(--accent)] flex items-center justify-center text-[var(--accent)]"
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

          <div className="mt-6 pt-4 border-t border-[var(--rule)] flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)] font-mono">
                Reward
              </p>
              <p className="text-sm font-medium text-[var(--ink)]">{rewardTitle}</p>
            </div>
            {isRewardReady ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--success)] text-[var(--chalk)] text-xs font-medium rounded-sm shrink-0">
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
          <p className="text-[11px] text-[var(--ink-muted)]">
            No app required
          </p>
        </div>
      </div>

      {interactive && (
        <div className="flex items-center gap-2.5 w-full">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96, y: 1 }}
            transition={{ duration: 0.1 }}
            onClick={handleStamp}
            disabled={isRewardReady}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium rounded-sm transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isRewardReady ? (
              <>
                <Check className="w-4 h-4" strokeWidth={2} /> Free coffee unlocked
              </>
            ) : (
              <>
                <Stamp className="w-4 h-4" strokeWidth={1.5} /> Stamp card
              </>
            )}
          </motion.button>
          <button
            type="button"
            onClick={handleReset}
            className={`inline-flex items-center justify-center w-11 h-11 border rounded-sm transition-colors cursor-pointer ${
              darkMode
                ? "border-white/15 text-zinc-300 hover:bg-white/5"
                : "border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)]"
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
