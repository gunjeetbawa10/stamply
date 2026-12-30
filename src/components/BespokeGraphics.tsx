"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Bell,
  Check,
  Coffee,
  CreditCard,
  Gift,
  MapPin,
  Stamp,
  Star,
  Store,
  Ticket,
} from "lucide-react";

/**
 * Custom editorial SVG illustration of an artisan coffee tin + soggy paper card
 * for the hero's opening visual. Flat Stamp & Ink print aesthetic, zero gradients.
 */
export function ArtisanCoffeeTin() {
  return (
    <div className="relative w-full max-w-[350px] mx-auto select-none">
      {/* Tilted soggy paper card tucked behind the coffee tin */}
      <div className="absolute -top-5 -right-3 w-44 bg-[var(--surface)] border-2 border-dashed border-[var(--ink)] p-3 rotate-6 shadow-[5px_5px_0px_#DDD6C8] z-0">
        <p className="font-mono text-[9px] uppercase tracking-wider text-[var(--accent)] font-semibold">
          Lost in jeans #14
        </p>
        <p className="font-display text-sm font-medium mt-0.5">Paper Card</p>
        <div className="grid grid-cols-5 gap-1 mt-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              className="aspect-square border border-[var(--rule)] flex items-center justify-center"
            >
              {i === 0 && <Stamp className="w-2.5 h-2.5 text-[var(--accent)]" />}
            </div>
          ))}
        </div>
      </div>

      {/* Custom SVG Artisan Coffee Can */}
      <div className="relative z-10 bg-[var(--surface)] border-2 border-[var(--ink)] p-6 shadow-[10px_10px_0px_#17181B]">
        <svg
          viewBox="0 0 280 250"
          className="w-full h-auto"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Artisan roasted coffee tin illustration"
        >
          {/* Steam lines */}
          <path
            d="M112 34C108 24 118 18 114 8"
            stroke="#D9432F"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M140 30C136 18 146 12 142 2"
            stroke="#17181B"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M168 34C164 24 174 18 170 8"
            stroke="#D9432F"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Lid */}
          <rect
            x="56"
            y="44"
            width="168"
            height="22"
            rx="4"
            fill="#17181B"
          />
          <rect
            x="66"
            y="50"
            width="148"
            height="4"
            fill="#F4EFE6"
            fillOpacity="0.25"
          />

          {/* Tin body */}
          <rect
            x="62"
            y="66"
            width="156"
            height="164"
            rx="6"
            fill="#F4EFE6"
            stroke="#17181B"
            strokeWidth="3"
          />

          {/* Postal Red band */}
          <rect x="64" y="90" width="152" height="92" fill="#D9432F" />
          <line x1="64" y1="98" x2="216" y2="98" stroke="#F4EFE6" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="64" y1="174" x2="216" y2="174" stroke="#F4EFE6" strokeWidth="1.5" strokeDasharray="4 4" />

          {/* Center label emblem */}
          <circle cx="140" cy="136" r="30" fill="#FBF8F2" stroke="#17181B" strokeWidth="2.5" />
          <path
            d="M127 132H150V143C150 148 146 151 138.5 151C131 151 127 148 127 143V132Z"
            fill="#17181B"
          />
          <path
            d="M150 135H154C156 135 157.5 136.5 157.5 138.5C157.5 140.5 156 142 154 142H150"
            stroke="#17181B"
            strokeWidth="2.5"
          />
          <line x1="125" y1="154" x2="152" y2="154" stroke="#17181B" strokeWidth="2.5" strokeLinecap="round" />

          {/* Bottom tin typography */}
          <rect x="86" y="194" width="108" height="18" fill="#17181B" />
          <text
            x="140"
            y="206"
            textAnchor="middle"
            fill="#F4EFE6"
            fontSize="9"
            fontFamily="monospace"
            letterSpacing="2"
          >
            HOUSE ROAST · PR1
          </text>
        </svg>

        <div className="mt-3 pt-3 border-t border-[var(--rule)] flex items-center justify-between font-mono text-[11px]">
          <span className="text-[var(--ink-muted)]">EST. PAPER CARDS LOST</span>
          <span className="font-semibold text-[var(--accent)]">TOO MANY</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Crisp A5 counter QR poster stand with animated postal-red laser scan bar.
 */
export function CrispQrPoster() {
  const reduced = useReducedMotion();

  return (
    <div className="w-full max-w-[330px] bg-[var(--surface)] border-2 border-[var(--ink)] p-6 text-center shadow-[10px_10px_0px_#17181B]">
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)] border-b border-[var(--rule)] pb-2.5">
        <span>A5 Counter Stand</span>
        <span className="text-[var(--success)]">Ready to print</span>
      </div>

      <p className="font-display text-2xl font-medium mt-4">
        Scan for free coffee.
      </p>
      <p className="text-xs text-[var(--ink-muted)] mt-1">
        30 seconds · No app download
      </p>

      <div className="relative my-5 p-4 bg-white border-2 border-[var(--ink)] mx-auto w-[186px] h-[186px] flex items-center justify-center">
        <svg
          viewBox="0 0 120 120"
          className="w-full h-full text-[var(--ink)]"
          fill="currentColor"
          aria-label="Stamply QR Code"
        >
          <path d="M4 4h32v32H4V4zm6 6v20h20V10H10zm4 4h12v12H14V14z" />
          <path d="M84 4h32v32H84V4zm6 6v20h20V10H90zm4 4h12v12H94V14z" />
          <path d="M4 84h32v32H4V84zm6 6v20h20V90H10zm4 4h12v12H14V94z" />
          <rect x="44" y="8" width="8" height="8" />
          <rect x="60" y="8" width="8" height="8" />
          <rect x="44" y="24" width="16" height="8" />
          <rect x="68" y="24" width="8" height="8" />
          <rect x="8" y="44" width="8" height="16" />
          <rect x="24" y="44" width="16" height="8" />
          <rect x="48" y="44" width="24" height="8" />
          <rect x="80" y="44" width="16" height="8" />
          <rect x="104" y="44" width="8" height="16" />
          <rect x="8" y="68" width="16" height="8" />
          <rect x="32" y="60" width="8" height="16" />
          <rect x="48" y="60" width="8" height="16" />
          <rect x="64" y="60" width="16" height="8" />
          <rect x="88" y="60" width="16" height="8" />
          <rect x="44" y="84" width="16" height="8" />
          <rect x="68" y="84" width="8" height="16" />
          <rect x="84" y="84" width="16" height="8" />
          <rect x="104" y="84" width="8" height="28" />
          <rect x="44" y="100" width="8" height="12" />
          <rect x="60" y="104" width="24" height="8" />
        </svg>
        {!reduced && (
          <motion.div
            aria-hidden="true"
            animate={{ y: [-72, 72, -72] }}
            transition={{ repeat: Infinity, duration: 2.3, ease: "easeInOut" }}
            className="absolute left-2 right-2 h-[3px] bg-[var(--accent)]"
          />
        )}
      </div>

      <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
        Name · Email · Phone (optional)
      </p>
      <Link
        href="/join"
        className="mt-4 inline-flex items-center justify-center gap-1.5 w-full py-2.5 bg-[var(--ink)] text-[var(--chalk)] text-xs font-medium hover:bg-[var(--accent)] transition-colors"
      >
        Try the live join screen <ArrowUpRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}

type CardKind = "stamp" | "points" | "prepaid" | "coupon" | "shared";

const cardTypes: {
  id: CardKind;
  label: string;
  plan: string;
  icon: typeof Stamp;
  title: string;
  metricLabel: string;
  metricValue: string;
  subLabel: string;
  subValue: string;
  note: string;
}[] = [
  {
    id: "stamp",
    label: "Stamp Card",
    plan: "Free & up",
    icon: Stamp,
    title: "Mill & Bean Coffee",
    metricLabel: "STAMPS",
    metricValue: "6 / 8",
    subLabel: "NEXT REWARD",
    subValue: "Free handcrafted flat white",
    note: "Classic buy-8-get-1-free, stamped in 2 seconds with rotating anti-fraud codes.",
  },
  {
    id: "points",
    label: "Points Card",
    plan: "Starter & up",
    icon: Star,
    title: "Copper & Rye Bistro",
    metricLabel: "POINTS",
    metricValue: "420 PTS",
    subLabel: "TIER REWARD",
    subValue: "£10 off dinner at 500 pts",
    note: "Reward bigger baskets automatically based on pounds spent at the till.",
  },
  {
    id: "prepaid",
    label: "Prepaid Pack",
    plan: "Pro",
    icon: CreditCard,
    title: "North Street Barbers",
    metricLabel: "BALANCE",
    metricValue: "£48.00",
    subLabel: "VISITS LEFT",
    subValue: "3 of 5 skin fades prepaid",
    note: "Get paid this month for visits next month. Includes monthly accountant liability CSV.",
  },
  {
    id: "coupon",
    label: "Welcome Coupon",
    plan: "Starter & up",
    icon: Ticket,
    title: "Velvet Crumb Bakery",
    metricLabel: "OFFER",
    metricValue: "2-FOR-1",
    subLabel: "VALID",
    subValue: "Quiet Tuesdays · 2pm–5pm",
    note: "Single-use digital vouchers to fill quiet afternoons without printing flyers.",
  },
  {
    id: "shared",
    label: "Preston Shared",
    plan: "Growth & up",
    icon: Store,
    title: "Preston High Street Pass",
    metricLabel: "SHOPS",
    metricValue: "10 LOCAL",
    subLabel: "CROSS-REWARD",
    subValue: "Earn at the café, spend at the barber",
    note: "One neighbourhood card across independent shops. Our local network moat.",
  },
];

/**
 * Interactive multi-card deck showing every card format (matches & beats TAPPI).
 */
export function CardTypesDeck() {
  const [active, setActive] = useState<CardKind>("stamp");
  const current = cardTypes.find((c) => c.id === active) || cardTypes[0];
  const Icon = current.icon;

  return (
    <div className="grid lg:grid-cols-12 gap-8 items-center">
      {/* Selector list */}
      <div className="lg:col-span-5 space-y-2">
        {cardTypes.map((card) => {
          const ItemIcon = card.icon;
          const isSelected = card.id === active;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setActive(card.id)}
              className={`w-full text-left p-4 border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                isSelected
                  ? "bg-[var(--ink)] text-[var(--chalk)] border-[var(--ink)] shadow-[5px_5px_0px_#D9432F]"
                  : "bg-[var(--surface)] text-[var(--ink)] border-[var(--rule)] hover:border-[var(--ink)]"
              }`}
            >
              <div className="flex items-center gap-3">
                <ItemIcon
                  className={`w-4 h-4 ${
                    isSelected ? "text-[var(--accent)]" : "text-[var(--ink-muted)]"
                  }`}
                  strokeWidth={1.5}
                />
                <span className="font-medium text-sm">{card.label}</span>
              </div>
              <span
                className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 border ${
                  isSelected
                    ? "border-white/25 text-zinc-300"
                    : "border-[var(--rule)] text-[var(--ink-muted)]"
                }`}
              >
                {card.plan}
              </span>
            </button>
          );
        })}
      </div>

      {/* Live animated card stage */}
      <div className="lg:col-span-7 flex flex-col items-center">
        <div className="w-full max-w-[420px] min-h-[300px] relative flex items-center justify-center">
          {/* Stacked backing cards for physical depth */}
          <div
            aria-hidden="true"
            className="absolute inset-x-4 top-3 bottom-0 border border-[var(--ink)] bg-[var(--paper)] -rotate-2"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-2 top-1.5 bottom-1 border border-[var(--ink)] bg-[var(--surface)] rotate-1"
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 14, rotate: -2 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, y: -12, rotate: 2 }}
              transition={{ duration: 0.22 }}
              className="relative z-10 w-full bg-[var(--surface)] border-2 border-[var(--ink)] shadow-[10px_10px_0px_#17181B] overflow-hidden"
            >
              <div className="bg-[var(--ink)] text-[var(--chalk)] p-5 flex items-start justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                    {current.label} · Apple &amp; Google Wallet
                  </p>
                  <h3 className="font-display text-2xl font-medium mt-1">
                    {current.title}
                  </h3>
                </div>
                <div className="w-10 h-10 border border-white/20 flex items-center justify-center text-[var(--accent)]">
                  <Icon className="w-5 h-5" strokeWidth={1.5} />
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div className="flex items-end justify-between border-b border-[var(--rule)] pb-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                      {current.metricLabel}
                    </p>
                    <p className="font-mono text-3xl font-semibold text-[var(--ink)] tabular-nums mt-1">
                      {current.metricValue}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--success)] text-[var(--chalk)] font-mono text-[10px] uppercase">
                    <Check className="w-3 h-3" strokeWidth={2} /> Active
                  </span>
                </div>

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                    {current.subLabel}
                  </p>
                  <p className="text-base font-medium text-[var(--ink)] mt-0.5">
                    {current.subValue}
                  </p>
                </div>

                <p className="text-xs text-[var(--ink-muted)] leading-relaxed border-t border-[var(--rule)] pt-4">
                  {current.note}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/**
 * Interactive Geopush Lock-Screen illustration.
 */
export function GeopushPhoneGraphic() {
  const [triggered, setTriggered] = useState(true);

  return (
    <div className="w-full max-w-[320px] mx-auto bg-[var(--ink)] text-[var(--chalk)] border-2 border-[var(--ink)] rounded-[32px] p-5 shadow-[10px_10px_0px_#DDD6C8]">
      {/* Phone notch & status */}
      <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400 mb-5 px-1">
        <span>08:42</span>
        <div className="w-16 h-3.5 rounded-full bg-black border border-white/10" />
        <span>5G</span>
      </div>

      <div className="text-center mb-5">
        <p className="font-display text-4xl font-medium tracking-tight">08:42</p>
        <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-400 mt-1">
          Tuesday · Fishergate, PR1
        </p>
      </div>

      <AnimatePresence mode="wait">
        {triggered ? (
          <motion.div
            key="notif"
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 360, damping: 24 }}
            className="bg-[var(--surface)] text-[var(--ink)] border border-[var(--ink)] rounded-xl p-4 space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider font-semibold text-[var(--accent)]">
                <MapPin className="w-3 h-3" strokeWidth={2} /> Nearby · Wallet
              </span>
              <span className="font-mono text-[10px] text-[var(--ink-muted)]">now</span>
            </div>
            <p className="font-display text-base font-semibold">Mill &amp; Bean Coffee</p>
            <p className="text-xs text-[var(--ink-muted)] leading-snug">
              You&apos;re 1 stamp away from a free flat white. Pop in before 10am.
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="border border-dashed border-white/20 rounded-xl p-5 text-center text-xs text-zinc-400"
          >
            Customer walks near your shop...
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setTriggered((v) => !v)}
        className="mt-5 w-full py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] font-mono text-[11px] uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <Bell className="w-3.5 h-3.5" strokeWidth={1.5} />
        {triggered ? "Replay lock-screen ping" : "Trigger nearby ping"}
      </button>

      <p className="mt-3 text-[10px] text-zinc-500 text-center leading-snug">
        Shown when the customer is near your shop, if iOS/Android decides it&apos;s a good moment.
      </p>
    </div>
  );
}

/**
 * Custom editorial chart illustrating Measured Uplift (10% holdout group).
 */
export function UpliftChartGraphic() {
  const reduced = useReducedMotion();

  return (
    <div className="bg-[var(--surface)] border-2 border-[var(--ink)] p-6 sm:p-7 shadow-[8px_8px_0px_#17181B]">
      <div className="flex items-center justify-between border-b border-[var(--rule)] pb-3 mb-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            Measured uplift · 10% holdout test
          </p>
          <p className="font-display text-xl font-medium mt-0.5">
            Proof, not guesswork.
          </p>
        </div>
        <span className="px-2.5 py-1 bg-[var(--success)] text-[var(--chalk)] font-mono text-xs font-semibold">
          +14% LIFT
        </span>
      </div>

      <div className="space-y-5 font-mono text-xs">
        <div>
          <div className="flex justify-between mb-1.5">
            <span className="text-[var(--ink)] font-medium">
              Regulars who got win-back ping (90%)
            </span>
            <span className="font-bold text-[var(--success)] tabular-nums">29% returned</span>
          </div>
          <div className="w-full h-7 bg-[var(--paper)] border border-[var(--ink)] overflow-hidden">
            <motion.div
              initial={reduced ? { width: "78%" } : { width: 0 }}
              whileInView={{ width: "78%" }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="h-full bg-[var(--success)]"
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between mb-1.5">
            <span className="text-[var(--ink-muted)]">
              Random holdout group — not messaged (10%)
            </span>
            <span className="font-semibold text-[var(--ink-muted)] tabular-nums">15% returned</span>
          </div>
          <div className="w-full h-7 bg-[var(--paper)] border border-[var(--rule)] overflow-hidden">
            <motion.div
              initial={reduced ? { width: "40%" } : { width: 0 }}
              whileInView={{ width: "40%" }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="h-full bg-[var(--ink)]"
            />
          </div>
        </div>
      </div>

      <p className="mt-5 pt-4 border-t border-[var(--rule)] text-xs text-[var(--ink-muted)] leading-relaxed">
        We hold back a random 10% of regulars on each win-back campaign so you see the
        real difference your message made — not people who would have walked in anyway.
      </p>
    </div>
  );
}
