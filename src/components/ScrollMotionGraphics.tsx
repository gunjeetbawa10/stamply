"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  MotionValue,
} from "framer-motion";
import { Check, Coffee } from "lucide-react";

function ScrollStampNode({
  index,
  total,
  progress,
  reduced,
}: {
  index: number;
  total: number;
  progress: MotionValue<number>;
  reduced: boolean | null;
}) {
  const start = (index / total) * 0.72 + 0.08;
  const end = start + 0.1;

  const scale = useTransform(progress, [start, end], [0.75, 1]);
  const opacity = useTransform(progress, [start, end], [0.22, 1]);
  const rotate = useTransform(progress, [start, end], [-16, -5]);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-[var(--ink)] bg-[var(--surface)] flex items-center justify-center relative">
        <motion.div
          style={
            reduced
              ? { opacity: 1, scale: 1, rotate: -5 }
              : { opacity, scale, rotate }
          }
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border-2 border-[var(--accent)] bg-[var(--paper)] text-[var(--accent)] flex items-center justify-center"
        >
          <Coffee className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={1.75} />
        </motion.div>
      </div>
      <span className="font-mono text-[10px] text-[var(--ink-muted)] tabular-nums">
        0{index + 1}
      </span>
    </div>
  );
}

/**
 * Scroll-scrubbed interactive stamp journey: as you scroll down (mobile & desktop),
 * 8 stamps land one by one along a progress track and unlock the reward seal.
 */
export function ScrollStampJourney() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
  });

  const lineScaleX = useTransform(smoothProgress, [0.1, 0.82], [0, 1]);
  const sealScale = useTransform(smoothProgress, [0.68, 0.82], [0.6, 1]);
  const sealOpacity = useTransform(smoothProgress, [0.68, 0.82], [0, 1]);
  const sealRotate = useTransform(smoothProgress, [0.68, 0.86], [-18, -6]);

  return (
    <section
      ref={containerRef}
      className="border-b-2 border-[var(--ink)] bg-[var(--surface)] py-16 sm:py-20 px-5 sm:px-6 overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent)] mb-2">
              Scroll-driven journey
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.04]">
              Watch 8 visits turn into a <em className="italic font-normal">habit.</em>
            </h2>
          </div>

          <motion.div
            style={
              reduced
                ? { opacity: 1, scale: 1, rotate: -6 }
                : { opacity: sealOpacity, scale: sealScale, rotate: sealRotate }
            }
            className="inline-flex items-center gap-2 px-4 py-2 border-2 border-[var(--success)] bg-[var(--paper)] text-[var(--success)] font-mono text-xs uppercase font-bold tracking-wider self-start sm:self-auto"
          >
            <Check className="w-4 h-4" strokeWidth={2.5} />
            8/8 · Free Coffee Unlocked
          </motion.div>
        </div>

        {/* Animated progress rail */}
        <div className="relative pt-2">
          <div className="hidden lg:block absolute top-9 left-7 right-7 h-[2px] bg-[var(--rule)]">
            <motion.div
              style={reduced ? { scaleX: 1 } : { scaleX: lineScaleX }}
              className="h-full origin-left bg-[var(--accent)]"
            />
          </div>

          <div className="grid grid-cols-4 lg:grid-cols-8 gap-y-6 gap-x-3 relative z-10">
            {Array.from({ length: 8 }).map((_, idx) => (
              <ScrollStampNode
                key={idx}
                index={idx}
                total={8}
                progress={smoothProgress}
                reduced={reduced}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Smooth scroll-linked parallax float wrapper for editorial graphics & cards.
 */
export function ScrollFloatGraphic({
  children,
  offset = 28,
}: {
  children: React.ReactNode;
  offset?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);
  const smoothY = useSpring(y, { stiffness: 160, damping: 26 });

  return (
    <div ref={ref} className="w-full">
      <motion.div style={reduced ? undefined : { y: smoothY }}>
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-scrubbed rotating postal seal badge.
 */
export function ScrollSpinSeal({ text = "PRESTON · PR1 · EST 2026" }: { text?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 90]);

  return (
    <div ref={ref} className="inline-block" aria-hidden="true">
      <motion.div
        style={reduced ? undefined : { rotate }}
        className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 border-dashed border-[var(--accent)] bg-[var(--paper)] flex items-center justify-center p-2 text-center shadow-sm"
      >
        <span className="font-mono text-[8px] sm:text-[9px] uppercase font-bold tracking-widest text-[var(--accent)] leading-tight">
          {text}
        </span>
      </motion.div>
    </div>
  );
}
