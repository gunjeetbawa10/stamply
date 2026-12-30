"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Check, QrCode, Stamp, Wifi } from "lucide-react";

export default function StaffScannerPage() {
  const [memberCode, setMemberCode] = useState("PR1-4092");
  const [stamped, setStamped] = useState(false);
  const [count, setCount] = useState(5);

  const handleStamp = () => {
    setStamped(true);
    setCount((prev) => (prev >= 8 ? 0 : prev + 1));
    setTimeout(() => setStamped(false), 1600);
  };

  return (
    <div className="min-h-screen bg-[var(--night)] text-[var(--chalk)] flex flex-col justify-between p-5">
      <header className="flex items-center justify-between border-b border-white/10 pb-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-zinc-300 hover:text-white min-h-[48px]"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Dashboard
        </Link>
        <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--success)]">
          <Wifi className="w-3.5 h-3.5" strokeWidth={1.5} /> Online · Queue 0
        </div>
      </header>

      <main className="max-w-md w-full mx-auto py-8 space-y-6">
        <div className="text-center">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-zinc-400">
            Staff Scanner · Mill &amp; Bean Coffee
          </p>
          <h1 className="font-display text-3xl font-medium mt-1">
            Tap to stamp pass
          </h1>
        </div>

        <div className="border border-white/15 bg-[#191B1F] p-6 space-y-5">
          <div className="aspect-square max-w-[220px] mx-auto border border-dashed border-white/25 flex flex-col items-center justify-center text-zinc-400">
            <QrCode className="w-12 h-12 mb-2 text-[var(--chalk)]" strokeWidth={1.25} />
            <p className="font-mono text-xs">Camera scan ready</p>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-zinc-400 mb-1.5">
              Or enter member code
            </label>
            <input
              type="text"
              value={memberCode}
              onChange={(e) => setMemberCode(e.target.value.toUpperCase())}
              className="w-full min-h-[48px] px-4 bg-[var(--night)] border border-white/20 font-mono text-base uppercase text-[var(--chalk)] tracking-widest focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="flex items-center justify-between text-sm border-t border-white/10 pt-4">
            <span className="text-zinc-400">Current stamps</span>
            <span className="font-mono text-xl font-semibold tabular-nums">
              {count}/8
            </span>
          </div>

          <AnimatePresence mode="wait">
            {stamped ? (
              <motion.div
                key="success"
                initial={{ scale: 0.96, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="w-full min-h-[56px] bg-[var(--success)] text-[var(--chalk)] font-medium text-base flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5" strokeWidth={2} />
                Stamp added · Wallet updated
              </motion.div>
            ) : (
              <motion.button
                key="btn"
                type="button"
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.1 }}
                onClick={handleStamp}
                className="w-full min-h-[56px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] font-medium text-base flex items-center justify-center gap-2 cursor-pointer"
              >
                <Stamp className="w-5 h-5" strokeWidth={1.5} />
                Add 1 stamp
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </main>

      <footer className="text-center font-mono text-[11px] text-zinc-500 pt-4 border-t border-white/10">
        Rotating anti-fraud code window: 60s · Idempotent sync enabled
      </footer>
    </div>
  );
}
