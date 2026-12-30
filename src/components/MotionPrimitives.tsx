"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { useCurrency } from "@/lib/currency";

/**
 * Dashed postal-red perforation progress line along the top of the viewport.
 */
export function ScrollPerforationBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });
  const reduced = useReducedMotion();

  if (reduced) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] z-[60] pointer-events-none bg-transparent"
    >
      <motion.div
        style={{ scaleX }}
        className="h-full origin-left bg-[var(--accent)]"
      />
    </div>
  );
}

/**
 * Till-style rolling metric number that counts up smoothly once in view.
 */
export function RollNumber({
  value,
  prefix = "",
  suffix = "",
  duration = 900,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView || reduced) {
      setDisplay(value);
      return;
    }
    let start: number | null = null;
    let rafId = 0;
    const step = (ts: number) => {
      if (start === null) start = ts;
      const progress = Math.min(1, (ts - start) / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    setDisplay(0);
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value, duration, reduced]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {display.toLocaleString("en-GB")}
      {suffix}
    </span>
  );
}

/**
 * Editorial SVG ink underline that draws under an italic word.
 */
export function InkUnderline({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();

  return (
    <span className="relative inline-block italic font-normal">
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 220 14"
        fill="none"
        preserveAspectRatio="none"
        className="absolute left-0 -bottom-1 w-full h-3 pointer-events-none"
      >
        <motion.path
          d="M3 10.5C58 4 148 3 217 9.5"
          stroke="var(--accent)"
          strokeWidth="3.5"
          strokeLinecap="round"
          initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    </span>
  );
}

/**
 * Animated printed weekly thermal owner receipt with print-head reveal and slamming postal seal.
 */
export function PrintReceipt() {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const reduced = useReducedMotion();
  const { currency, config, formatAmount } = useCurrency();

  const rows = [
    { label: "NEW WALLET PASSES", value: "+29", accent: false },
    { label: "TOTAL STAMPS SCANNED", value: "142", accent: false },
    { label: "LAPSED REGULARS BACK", value: "18", accent: true },
    { label: "REWARDS REDEEMED", value: "11", accent: false },
    { label: "MEASURED UPLIFT (VS 10% HOLDOUT)", value: "+14%", accent: true },
  ];

  return (
    <div ref={ref} className="relative w-full max-w-[380px] mx-auto">
      {/* Receipt card */}
      <motion.div
        whileHover={reduced ? undefined : { y: -4, rotate: -0.8 }}
        transition={{ duration: 0.2 }}
        className="relative bg-[var(--surface)] border-2 border-[var(--ink)] p-7 font-mono text-xs shadow-[12px_12px_0px_#17181B]"
      >
        {/* Animated print-head bar */}
        {!reduced && (
          <motion.div
            aria-hidden="true"
            initial={{ top: "10%", opacity: 0 }}
            animate={
              inView
                ? { top: ["10%", "88%"], opacity: [0, 1, 1, 0] }
                : { opacity: 0 }
            }
            transition={{ duration: 1.05, ease: "easeInOut" }}
            className="absolute left-3 right-3 h-[2px] bg-[var(--accent)] pointer-events-none z-20"
          />
        )}

        {/* Slamming postal seal */}
        <motion.div
          initial={
            reduced
              ? { scale: 1, opacity: 1, rotate: 12 }
              : { scale: 1.8, opacity: 0, rotate: -10 }
          }
          animate={
            inView
              ? { scale: 1, opacity: 1, rotate: 12 }
              : { scale: 1.8, opacity: 0, rotate: -10 }
          }
          transition={{
            delay: reduced ? 0 : 0.95,
            type: "spring",
            stiffness: 420,
            damping: 18,
          }}
          className="absolute -top-6 -right-5 w-20 h-20 rounded-full border-2 border-[var(--accent)] bg-[var(--paper)] flex flex-col items-center justify-center text-[var(--accent)] font-mono text-[9px] uppercase font-bold leading-tight shadow-sm z-30"
        >
          <span>VERIFIED</span>
          <span className="text-[11px] tracking-wider">PR1</span>
          <span>WEEKLY</span>
        </motion.div>

        <div className="text-center border-b border-dashed border-[var(--ink)] pb-4 mb-4">
          <p className="font-display text-2xl font-semibold text-[var(--ink)]">
            Stamply
          </p>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)] mt-1">
            Amber Roast Coffee · Fishergate
          </p>
          <p className="text-[10px] text-[var(--ink-muted)] mt-0.5">
            EXAMPLE OWNER SUMMARY · {currency} ({config.symbol})
          </p>
        </div>

        <div className="space-y-2.5 text-[var(--ink)]">
          {rows.map((row, i) => (
            <motion.div
              key={row.label}
              initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: reduced ? 0 : 0.12 + i * 0.12, duration: 0.22 }}
              className="flex justify-between gap-2"
            >
              <span className="text-[var(--ink-muted)]">{row.label}</span>
              <span
                className={`tabular-nums font-semibold ${
                  row.accent ? "text-[var(--success)]" : ""
                }`}
              >
                {row.value}
              </span>
            </motion.div>
          ))}

          <motion.div
            initial={reduced ? { opacity: 1 } : { opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ delay: reduced ? 0 : 0.78, duration: 0.25 }}
            className="border-t border-dashed border-[var(--ink)] my-3 pt-3 space-y-2"
          >
            <div className="flex justify-between text-sm font-bold">
              <span>EST. NET RETURN</span>
              <span className="text-[var(--success)] tabular-nums">{formatAmount(214, 2)}</span>
            </div>
            <div className="flex justify-between text-[11px] text-[var(--ink-muted)]">
              <span>GROWTH PLAN</span>
              <span className="tabular-nums">−{formatAmount(29, 2)}</span>
            </div>
            <div className="border-t-2 border-[var(--ink)] pt-3 flex justify-between text-base font-bold">
              <span>NET AHEAD</span>
              <span className="tabular-nums">+{formatAmount(185, 2)}</span>
            </div>
          </motion.div>
        </div>

        <p className="text-center text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] mt-5">
          *** Illustrative example · Real numbers once live ***
        </p>

        {/* Serrated receipt bottom edge via SVG */}
        <svg
          aria-hidden="true"
          viewBox="0 0 360 12"
          preserveAspectRatio="none"
          className="absolute -bottom-[11px] left-[-2px] w-[calc(100%+4px)] h-3"
        >
          <path
            d="M0 0 L15 11 L30 0 L45 11 L60 0 L75 11 L90 0 L105 11 L120 0 L135 11 L150 0 L165 11 L180 0 L195 11 L210 0 L225 11 L240 0 L255 11 L270 0 L285 11 L300 0 L315 11 L330 0 L345 11 L360 0"
            fill="var(--surface)"
            stroke="var(--ink)"
            strokeWidth="2"
          />
        </svg>
      </motion.div>
    </div>
  );
}
