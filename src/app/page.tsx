"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Coffee,
  Dumbbell,
  Lock,
  Menu,
  Scissors,
  ShoppingBag,
  Stamp,
  Store,
  Utensils,
  X,
} from "lucide-react";
import { WalletPassPreview } from "@/components/WalletPassPreview";
import { RoiCalculator } from "@/components/RoiCalculator";

function CrispQrPoster() {
  return (
    <div className="w-full max-w-[320px] bg-[var(--surface)] border-2 border-[var(--ink)] p-6 text-center shadow-[10px_10px_0px_#17181B]">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--ink-muted)]">
        Scan at the counter
      </p>
      <p className="font-display text-2xl font-medium mt-1">
        Free coffee, zero apps.
      </p>

      <div className="relative my-5 p-4 bg-white border border-[var(--rule)] mx-auto w-[190px] h-[190px] flex items-center justify-center">
        {/* Styled deterministic QR pattern SVG */}
        <svg
          viewBox="0 0 120 120"
          className="w-full h-full text-[var(--ink)]"
          fill="currentColor"
          aria-label="Stamply QR Code"
        >
          {/* Corner finders */}
          <path d="M4 4h32v32H4V4zm6 6v20h20V10H10zm4 4h12v12H14V14z" />
          <path d="M84 4h32v32H84V4zm6 6v20h20V10H90zm4 4h12v12H94V14z" />
          <path d="M4 84h32v32H4V84zm6 6v20h20V90H10zm4 4h12v12H14V94z" />
          {/* Data modules */}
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
          <rect x="88" y="60" width="8" height="16" />
          <rect x="44" y="84" width="16" height="8" />
          <rect x="68" y="84" width="8" height="16" />
          <rect x="84" y="84" width="16" height="8" />
          <rect x="104" y="84" width="8" height="28" />
          <rect x="44" y="100" width="8" height="12" />
          <rect x="60" y="104" width="24" height="8" />
        </svg>
        <motion.div
          animate={{ y: [-76, 76, -76] }}
          transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
          className="absolute left-2 right-2 h-[3px] bg-[var(--accent)]"
        />
      </div>

      <p className="font-mono text-[11px] text-[var(--ink-muted)]">
        Name · Email · Phone (optional)
      </p>
      <Link
        href="/join"
        className="mt-4 inline-flex items-center justify-center gap-1.5 w-full py-2.5 bg-[var(--ink)] text-[var(--chalk)] text-xs font-medium hover:bg-[var(--accent)] transition-colors"
      >
        Try the real join page <ArrowUpRight className="w-3.5 h-3.5" />
      </Link>
      {/* Mobile Sticky Bottom Quick Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--surface)] border-t border-[var(--ink)] grid grid-cols-3 text-xs font-medium">
        <Link href="/join" className="py-3.5 text-center border-r border-[var(--rule)] text-[var(--ink)]">
          Try Join
        </Link>
        <Link href="/scanner" className="py-3.5 text-center border-r border-[var(--rule)] text-[var(--accent)] font-semibold">
          Scanner
        </Link>
        <Link href="/register" className="py-3.5 text-center bg-[var(--ink)] text-[var(--chalk)]">
          Invite
        </Link>
      </nav>
    </div>
  );
}

const sectors = [
  { name: "Cafés", icon: Coffee, joke: "Because nobody has ever finished a soggy cardboard card." },
  { name: "Barbers", icon: Scissors, joke: "Remind Dave it's been five weeks before his mum says something." },
  { name: "Bakeries", icon: Store, joke: "Turn one Saturday sourdough person into a Tuesday habit." },
  { name: "Takeaways", icon: ShoppingBag, joke: "Stop paying 30% to delivery apps for your own regulars." },
  { name: "Restaurants", icon: Utensils, joke: "Reward the legends who actually book on a rainy Wednesday." },
  { name: "Gyms", icon: Dumbbell, joke: "Give them a better reason to show up than pure guilt." },
];

const plans = [
  {
    name: "Single Shop",
    monthly: 29,
    annual: 24,
    desc: "Less than two flat whites a week. Actually pays you back.",
    features: [
      "Apple Wallet & Google Wallet passes",
      "Unlimited members & stamps",
      "2-second browser staff scanner",
      "Weekly ROI report in pounds",
    ],
  },
  {
    name: "Growing Shop",
    monthly: 49,
    annual: 39,
    desc: "For busy counters that want lapsed regulars nudged back.",
    highlight: true,
    features: [
      "Everything in Single Shop",
      "Lapsed-regular alerts (21 days)",
      "Geofenced lock-screen reminders",
      "CSV / JSON data export (UK GDPR)",
    ],
  },
  {
    name: "Multi-Site",
    monthly: 89,
    annual: 72,
    desc: "Up to five shops sharing one balance. Very grown up.",
    features: [
      "Everything in Growing Shop",
      "Up to 5 locations included",
      "Staff PIN roles & audit log",
      "Priority UK support",
    ],
  },
];

const faqs = [
  {
    q: "Do my customers have to download an app?",
    a: "God, no. Nobody wants an 87MB app just to get a tenth flat white free. They scan your QR code, drop their name and email (phone optional), and save it straight to Apple Wallet or Google Wallet.",
  },
  {
    q: "Do you charge extra when my list grows?",
    a: "No. Charging you more for succeeding feels rude. Flat monthly price, unlimited members, unlimited wallet updates.",
  },
  {
    q: "Why is signup invite-only right now?",
    a: "We are testing with a tight batch of real shops before throwing the doors open. Got an invite code? Use it on the registration page.",
  },
  {
    q: "What if it doesn't pay for itself?",
    a: "30-day free trial, no card upfront. If it doesn't bring regulars back through your door, you pay literally £0.",
  },
];

export default function HomePage() {
  const [annual, setAnnual] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileStage, setMobileStage] = useState<1 | 2 | 3>(3);
  const heroRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end end"],
  });

  const beat1Opacity = useTransform(scrollYProgress, [0, 0.25, 0.35], [1, 1, 0]);
  const beat1Y = useTransform(scrollYProgress, [0, 0.35], [0, -28]);
  const beat1Rotate = useTransform(scrollYProgress, [0, 0.35], [-4, -14]);
  const beat1Scale = useTransform(scrollYProgress, [0, 0.35], [1, 0.88]);

  const beat2Opacity = useTransform(scrollYProgress, [0.28, 0.42, 0.58, 0.7], [0, 1, 1, 0]);
  const beat2Y = useTransform(scrollYProgress, [0.28, 0.42, 0.7], [24, 0, -24]);
  const beat2Scale = useTransform(scrollYProgress, [0.28, 0.48, 0.7], [0.92, 1, 0.94]);

  const beat3Opacity = useTransform(scrollYProgress, [0.62, 0.76, 1], [0, 1, 1]);
  const beat3Y = useTransform(scrollYProgress, [0.62, 0.78], [28, 0]);
  const beat3Scale = useTransform(scrollYProgress, [0.62, 0.78], [0.92, 1]);

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] overflow-x-hidden pb-16 lg:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[var(--paper)]/95 backdrop-blur-sm border-b border-[var(--rule)]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-display text-2xl font-semibold tracking-tight">
            Stamply
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm text-[var(--ink-muted)]">
            <Link href="/how-it-works" className="hover:text-[var(--ink)] transition-colors">
              How it works
            </Link>
            <Link href="/sectors" className="hover:text-[var(--ink)] transition-colors">
              Sectors
            </Link>
            <Link href="/roi" className="hover:text-[var(--ink)] transition-colors">
              ROI
            </Link>
            <Link href="/pricing" className="hover:text-[var(--ink)] transition-colors">
              Pricing
            </Link>
            <Link href="/preston" className="hover:text-[var(--ink)] transition-colors">
              Preston
            </Link>
            <Link href="/admin" className="hover:text-[var(--ink)] transition-colors">
              Super Admin
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="hidden sm:inline-block text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] px-2 py-1"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-xs sm:text-sm font-medium transition-colors"
            >
              <Lock className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">Invite access</span>
              <span className="sm:hidden">Invite</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)]"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[var(--rule)] bg-[var(--surface)] px-6 py-4 space-y-2">
            {[
              { href: "/how-it-works", label: "How it works" },
              { href: "/sectors", label: "Sectors" },
              { href: "/roi", label: "ROI calculator" },
              { href: "/pricing", label: "Pricing" },
              { href: "/preston", label: "Preston pilot" },
              { href: "/join", label: "Customer join demo" },
              { href: "/dashboard", label: "Owner dashboard" },
              { href: "/scanner", label: "Staff scanner" },
              { href: "/admin", label: "Super Admin" },
              { href: "/login", label: "Sign in" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm font-medium text-[var(--ink)] border-b border-[var(--rule)] last:border-b-0"
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </header>

      {/* Mobile Hero (Clean stacked flow, zero clipping, interactive 3-stage switcher) */}
      <section className="lg:hidden px-5 pt-8 pb-12 space-y-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] mb-3">
            Apple &amp; Google Wallet · Zero apps
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.03]">
            Another <em className="italic font-normal">coffee</em> card lost in the wash.
          </h1>
          <p className="mt-3 text-base text-[var(--ink-muted)] leading-relaxed">
            Replace soggy cardboard with a loyalty pass that lives inside your customer&apos;s
            Wallet. Tap below to see the transformation.
          </p>
        </div>

        <div className="grid grid-cols-3 border border-[var(--ink)] bg-[var(--surface)] text-[11px] font-mono uppercase">
          <button
            type="button"
            onClick={() => setMobileStage(1)}
            className={`py-2.5 text-center transition-colors ${
              mobileStage === 1 ? "bg-[var(--ink)] text-[var(--chalk)]" : "text-[var(--ink-muted)]"
            }`}
          >
            01 Paper
          </button>
          <button
            type="button"
            onClick={() => setMobileStage(2)}
            className={`py-2.5 text-center border-x border-[var(--ink)] transition-colors ${
              mobileStage === 2 ? "bg-[var(--ink)] text-[var(--chalk)]" : "text-[var(--ink-muted)]"
            }`}
          >
            02 QR Scan
          </button>
          <button
            type="button"
            onClick={() => setMobileStage(3)}
            className={`py-2.5 text-center transition-colors ${
              mobileStage === 3 ? "bg-[var(--accent)] text-[var(--chalk)]" : "text-[var(--ink-muted)]"
            }`}
          >
            03 Wallet
          </button>
        </div>

        <div className="flex justify-center pt-1">
          {mobileStage === 1 && (
            <div className="w-full max-w-[330px] bg-[var(--surface)] border-2 border-dashed border-[var(--ink)] p-6 text-center shadow-[6px_6px_0px_#DDD6C8]">
              <Coffee className="w-12 h-12 mx-auto text-[var(--ink)] mb-3" strokeWidth={1.25} />
              <p className="font-display text-2xl font-medium">Mystery Café Card #14</p>
              <p className="font-mono text-xs text-[var(--ink-muted)] mt-1">
                Buy 9, get 1 free (if you ever remember it)
              </p>
              <div className="grid grid-cols-5 gap-2 mt-5">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className={`aspect-square border border-[var(--rule)] flex items-center justify-center ${
                      i === 0 ? "text-[var(--accent)]" : ""
                    }`}
                  >
                    {i === 0 ? <Stamp className="w-4 h-4" strokeWidth={1.5} /> : ""}
                  </div>
                ))}
              </div>
              <p className="mt-4 font-mono text-[10px] uppercase tracking-wider text-[var(--accent)]">
                Status: Currently in jeans pocket
              </p>
            </div>
          )}

          {mobileStage === 2 && <CrispQrPoster />}

          {mobileStage === 3 && <WalletPassPreview />}
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <Link
            href="/join"
            className="py-3 px-3 bg-[var(--accent)] text-[var(--chalk)] text-sm font-medium text-center"
          >
            Try /join demo
          </Link>
          <Link
            href="/dashboard"
            className="py-3 px-3 border border-[var(--ink)] bg-[var(--surface)] text-[var(--ink)] text-sm font-medium text-center"
          >
            Dashboard
          </Link>
        </div>
      </section>

      {/* Desktop Scroll-Driven Morphing Hero */}
      <section ref={heroRef} className="hidden lg:block relative h-[260vh]">
        <div className="sticky top-16 h-[calc(100vh-4rem)] flex items-center overflow-hidden">
          <div className="max-w-7xl mx-auto px-5 sm:px-6 w-full grid lg:grid-cols-12 gap-6 lg:gap-12 items-center">
            <div className="lg:col-span-6 relative min-h-[210px] sm:min-h-[280px] lg:min-h-[360px]">
              {/* Beat 1 */}
              <motion.div
                style={{ opacity: beat1Opacity, y: beat1Y }}
                className="absolute inset-0 flex flex-col justify-center"
              >
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-4">
                  01 / The tragedy of cardboard
                </p>
                <h1 className="font-display text-5xl sm:text-7xl lg:text-[80px] font-medium tracking-[-0.035em] leading-[0.98]">
                  Another <em className="italic font-normal">coffee</em> card lost in the wash.
                </h1>
                <p className="mt-6 text-[18px] text-[var(--ink-muted)] max-w-[46ch]">
                  Your regulars own 14 soggy paper cards with exactly one stamp each.
                  Scroll down to watch us kill the cardboard forever.
                </p>
                <p className="mt-7 font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink)]">
                  ↓ Scroll to transform the card
                </p>
              </motion.div>

              {/* Beat 2 */}
              <motion.div
                style={{ opacity: beat2Opacity, y: beat2Y }}
                className="absolute inset-0 flex flex-col justify-center"
              >
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-4">
                  02 / Scan → Name &amp; Email → Done
                </p>
                <h2 className="font-display text-5xl sm:text-6xl lg:text-[72px] font-medium tracking-[-0.035em] leading-[1.0]">
                  Zero 87MB apps. Zero <em className="italic font-normal">password</em> tears.
                </h2>
                <p className="mt-6 text-[18px] text-[var(--ink-muted)] max-w-[46ch]">
                  Customer scans your QR code, enters their name and email (phone is optional),
                  and saves it straight to their Wallet in under 30 seconds.
                </p>
                <div className="mt-6">
                  <Link
                    href="/join"
                    className="inline-flex items-center gap-2 px-5 py-3 border-2 border-[var(--ink)] text-sm font-medium hover:bg-[var(--ink)] hover:text-[var(--chalk)] transition-colors"
                  >
                    Open live /join screen <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>

              {/* Beat 3 */}
              <motion.div
                style={{ opacity: beat3Opacity, y: beat3Y }}
                className="absolute inset-0 flex flex-col justify-center"
              >
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--success)] mb-4">
                  03 / Welcome to the future
                </p>
                <h2 className="font-display text-5xl sm:text-6xl lg:text-[72px] font-medium tracking-[-0.035em] leading-[1.0]">
                  Lives right in their <em className="italic font-normal">Wallet.</em>
                </h2>
                <p className="mt-6 text-[18px] text-[var(--ink-muted)] max-w-[46ch]">
                  Next to their bank card. Reminds them when they walk past your street.
                  Shows you the exact return in pounds.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium transition-colors"
                  >
                    Redeem invite code <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </Link>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 px-6 py-3 border border-[var(--ink)] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--chalk)] text-sm font-medium transition-colors"
                  >
                    Owner dashboard
                  </Link>
                </div>
              </motion.div>
            </div>

            <div className="lg:col-span-6 relative h-[360px] sm:h-[420px] lg:h-[460px] flex items-center justify-center scale-[0.86] sm:scale-95 lg:scale-100 origin-center">
              {/* Visual 1: Sad Paper Card */}
              <motion.div
                style={{ opacity: beat1Opacity, rotate: beat1Rotate, scale: beat1Scale }}
                className="absolute w-full max-w-[340px] bg-[var(--surface)] border-2 border-dashed border-[var(--ink)] p-7 text-center shadow-[10px_10px_0px_#DDD6C8]"
              >
                <Coffee className="w-14 h-14 mx-auto text-[var(--ink)] mb-4" strokeWidth={1.25} />
                <p className="font-display text-2xl font-medium">
                  Mystery Café Card #14
                </p>
                <p className="font-mono text-xs text-[var(--ink-muted)] mt-2">
                  Buy 9, get 1 free (if you ever remember it)
                </p>
                <div className="grid grid-cols-5 gap-2 mt-6">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div
                      key={i}
                      className={`aspect-square border border-[var(--rule)] flex items-center justify-center ${
                        i === 0 ? "text-[var(--accent)]" : ""
                      }`}
                    >
                      {i === 0 ? <Stamp className="w-4 h-4" strokeWidth={1.5} /> : ""}
                    </div>
                  ))}
                </div>
                <p className="mt-5 font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                  Status: Currently in jeans pocket
                </p>
              </motion.div>

              {/* Visual 2: Crisp QR Poster */}
              <motion.div
                style={{ opacity: beat2Opacity, scale: beat2Scale }}
                className="absolute flex items-center justify-center"
              >
                <CrispQrPoster />
              </motion.div>

              {/* Visual 3: Live Interactive Wallet Pass */}
              <motion.div
                style={{ opacity: beat3Opacity, scale: beat3Scale }}
                className="absolute w-full"
              >
                <WalletPassPreview />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Bold Numbers Strip */}
      <section className="border-t border-b border-[var(--ink)] bg-[var(--ink)] text-[var(--chalk)]">
        <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <p className="font-mono text-3xl sm:text-4xl font-semibold tabular-nums">0</p>
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400 mt-1">Apps to download</p>
          </div>
          <div>
            <p className="font-mono text-3xl sm:text-4xl font-semibold tabular-nums">2 sec</p>
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400 mt-1">Average stamp time</p>
          </div>
          <div>
            <p className="font-mono text-3xl sm:text-4xl font-semibold tabular-nums">£0</p>
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400 mt-1">Per-customer fees</p>
          </div>
          <div>
            <p className="font-mono text-3xl sm:text-4xl font-semibold tabular-nums">100%</p>
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400 mt-1">Your customer data</p>
          </div>
        </div>
      </section>

      {/* Animated Marquee Banner */}
      <div className="border-b border-[var(--ink)] bg-[var(--accent)] text-[var(--chalk)] overflow-hidden py-3">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ repeat: Infinity, duration: 22, ease: "linear" }}
          className="flex whitespace-nowrap gap-10 font-mono text-xs uppercase tracking-[0.18em]"
        >
          <span>No soggy paper cards</span>
          <span>•</span>
          <span>Apple Wallet &amp; Google Wallet</span>
          <span>•</span>
          <span>Zero 87MB app downloads</span>
          <span>•</span>
          <span>Built in Preston PR1</span>
          <span>•</span>
          <span>Flat GBP pricing</span>
          <span>•</span>
          <span>No soggy paper cards</span>
          <span>•</span>
          <span>Apple Wallet &amp; Google Wallet</span>
          <span>•</span>
          <span>Zero 87MB app downloads</span>
          <span>•</span>
          <span>Built in Preston PR1</span>
          <span>•</span>
          <span>Flat GBP pricing</span>
        </motion.div>
      </div>

      {/* Printed Thermal Receipt Proof Section */}
      <section className="border-b border-[var(--ink)] bg-[var(--paper)]">
        <div className="max-w-7xl mx-auto px-6 py-24 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 border border-[var(--ink)] bg-[var(--surface)] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] shadow-[3px_3px_0px_#17181B]">
              <span className="w-2 h-2 rounded-full bg-[var(--success)]" />
              Live weekly owner receipt
            </div>
            <h2 className="font-display text-4xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
              Proof that reads like a <em className="italic font-normal">till</em> receipt.
            </h2>
            <p className="text-[18px] text-[var(--ink-muted)] max-w-[48ch] leading-relaxed">
              Every Monday morning, owners get one plain-English summary. No fluff, no
              14-tab analytics dungeon — just how many regulars came back and what it was
              worth in pounds.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/roi"
                className="inline-flex items-center gap-2 px-5 py-3 bg-[var(--ink)] text-[var(--chalk)] text-sm font-medium hover:bg-[var(--accent)] transition-colors"
              >
                Calculate your shop&apos;s receipt <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-3 border border-[var(--ink)] bg-[var(--surface)] text-[var(--ink)] text-sm font-medium hover:bg-[var(--paper)] transition-colors"
              >
                Open live dashboard
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center">
            <motion.div
              whileHover={{ y: -4, rotate: -1 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-[360px] bg-[var(--surface)] border-2 border-[var(--ink)] p-7 font-mono text-xs shadow-[12px_12px_0px_#17181B] relative"
            >
              <div className="absolute -top-5 -right-5 w-20 h-20 rounded-full border-2 border-[var(--accent)] bg-[var(--paper)] flex flex-col items-center justify-center text-[var(--accent)] rotate-12 font-mono text-[9px] uppercase font-bold leading-tight shadow-sm">
                <span>VERIFIED</span>
                <span className="text-[11px]">PR1</span>
                <span>WEEKLY</span>
              </div>

              <div className="text-center border-b border-dashed border-[var(--ink)] pb-4 mb-4">
                <p className="font-display text-2xl font-semibold text-[var(--ink)]">Stamply</p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)] mt-1">
                  Amber Roast Coffee · Preston
                </p>
                <p className="text-[10px] text-[var(--ink-muted)] mt-0.5">
                  WEEKLY SUMMARY · DEC 2026
                </p>
              </div>

              <div className="space-y-2.5 text-[var(--ink)]">
                <div className="flex justify-between">
                  <span className="text-[var(--ink-muted)]">NEW WALLET PASSES</span>
                  <span className="tabular-nums font-semibold">+29</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--ink-muted)]">TOTAL STAMPS SCANNED</span>
                  <span className="tabular-nums font-semibold">142</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--ink-muted)]">LAPSED REGULARS BACK</span>
                  <span className="tabular-nums font-semibold text-[var(--success)]">18</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--ink-muted)]">REWARDS REDEEMED</span>
                  <span className="tabular-nums">11</span>
                </div>
                <div className="border-t border-dashed border-[var(--ink)] my-3 pt-3 flex justify-between text-sm font-bold">
                  <span>EST. NET RETURN</span>
                  <span className="text-[var(--success)] tabular-nums">£214.00</span>
                </div>
                <div className="flex justify-between text-[11px] text-[var(--ink-muted)]">
                  <span>SUBSCRIPTION</span>
                  <span className="tabular-nums">−£24.00</span>
                </div>
                <div className="border-t-2 border-[var(--ink)] pt-3 flex justify-between text-base font-bold">
                  <span>PROFIT</span>
                  <span className="tabular-nums">+£190.00</span>
                </div>
              </div>

              <p className="text-center text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] mt-6">
                *** Thank you for ditching cardboard ***
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3-Column Comparison: Paper vs App vs Stamply */}
      <section id="compare" className="bg-[var(--surface)] border-b border-[var(--rule)]">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="max-w-2xl mb-14">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--accent)] mb-3">
              The brutal truth
            </p>
            <h2 className="font-display text-4xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
              Paper is dead. Custom apps are <em className="italic font-normal">delusional.</em>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 border border-[var(--ink)] divide-y md:divide-y-0 md:divide-x divide-[var(--ink)]">
            <div className="p-8 bg-[var(--paper)]">
              <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)] mb-5">
                Paper cards
              </p>
              <ul className="space-y-3.5 text-sm text-[var(--ink-muted)]">
                <li className="flex gap-2.5"><X className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" /> Washed with their jeans</li>
                <li className="flex gap-2.5"><X className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" /> Zero customer data</li>
                <li className="flex gap-2.5"><X className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" /> Can&apos;t nudge lapsed regulars</li>
                <li className="flex gap-2.5"><X className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" /> Mate gives himself 6 stamps</li>
              </ul>
            </div>

            <div className="p-8 bg-[var(--paper)]">
              <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)] mb-5">
                Custom loyalty app
              </p>
              <ul className="space-y-3.5 text-sm text-[var(--ink-muted)]">
                <li className="flex gap-2.5"><X className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" /> 87MB download at the till</li>
                <li className="flex gap-2.5"><X className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" /> Forgotten password rage</li>
                <li className="flex gap-2.5"><X className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" /> Deleted in 48 hours</li>
                <li className="flex gap-2.5"><X className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" /> Costs a small fortune</li>
              </ul>
            </div>

            <div className="p-8 bg-[var(--surface)]">
              <p className="font-mono text-xs uppercase tracking-wider text-[var(--success)] mb-5">
                Stamply Wallet pass
              </p>
              <ul className="space-y-3.5 text-sm text-[var(--ink)]">
                <li className="flex gap-2.5"><Check className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" /> Scan QR → Name &amp; email → Done</li>
                <li className="flex gap-2.5"><Check className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" /> Lives inside Apple &amp; Google Wallet</li>
                <li className="flex gap-2.5"><Check className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" /> Flags regulars missing 21+ days</li>
                <li className="flex gap-2.5"><Check className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" /> Real ROI report in pounds (£)</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Sectors */}
      <section className="border-b border-[var(--rule)]">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="max-w-xl mb-12">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)] mb-3">
              Who it&apos;s for
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.02em]">
              Built for proper local shops.
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[var(--rule)]">
            {sectors.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.name}
                  className="p-8 border-r border-b border-[var(--rule)] bg-[var(--surface)] hover:bg-[var(--paper)] transition-colors"
                >
                  <Icon className="w-5 h-5 text-[var(--accent)] mb-4" strokeWidth={1.5} />
                  <h3 className="font-display text-2xl font-medium">{s.name}</h3>
                  <p className="text-sm text-[var(--ink-muted)] mt-2 leading-relaxed">{s.joke}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ROI Calculator */}
      <section id="calculator" className="border-b border-[var(--rule)] bg-[var(--paper)]">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="max-w-2xl mb-10">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)] mb-3">
              Do the maths
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.02em]">
              How much are forgotten regulars worth?
            </h2>
          </div>
          <RoiCalculator />
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-b border-[var(--rule)] bg-[var(--surface)]">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)] mb-3">
                Pricing
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.02em]">
                Flat fee. No cheeky surprises.
              </h2>
            </div>

            <div className="inline-flex border border-[var(--rule)] bg-[var(--paper)] p-1 self-start">
              <button
                type="button"
                onClick={() => setAnnual(false)}
                className={`px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                  !annual ? "bg-[var(--ink)] text-[var(--chalk)]" : "text-[var(--ink-muted)]"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnual(true)}
                className={`px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                  annual ? "bg-[var(--ink)] text-[var(--chalk)]" : "text-[var(--ink-muted)]"
                }`}
              >
                Annual (save 18%)
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`p-8 border flex flex-col justify-between bg-[var(--paper)] ${
                  plan.highlight ? "border-[var(--ink)] border-2 shadow-[6px_6px_0px_#17181B]" : "border-[var(--rule)]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-2xl font-medium">{plan.name}</h3>
                    {plan.highlight && (
                      <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 bg-[var(--ink)] text-[var(--chalk)]">
                        Popular
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[var(--ink-muted)] mt-2">{plan.desc}</p>
                  <div className="mt-6 pb-6 border-b border-[var(--rule)] flex items-baseline gap-1">
                    <span className="font-mono text-4xl font-semibold tabular-nums">
                      £{annual ? plan.annual : plan.monthly}
                    </span>
                    <span className="text-sm text-[var(--ink-muted)]">/month</span>
                  </div>
                  <ul className="mt-6 space-y-3 text-sm">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" strokeWidth={2} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/register"
                  className={`mt-8 w-full inline-flex items-center justify-center py-3 text-sm font-medium transition-colors ${
                    plan.highlight
                      ? "bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)]"
                      : "border border-[var(--ink)] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--chalk)]"
                  }`}
                >
                  Start 30-day free trial
                </Link>
              </div>
            ))}
          </div>

          {/* FAQ */}
          <div className="mt-20 pt-16 border-t border-[var(--rule)] max-w-3xl">
            <h3 className="font-display text-3xl font-medium mb-8">
              Questions people actually ask
            </h3>
            <div className="divide-y divide-[var(--rule)] border-t border-b border-[var(--rule)]">
              {faqs.map((item) => (
                <div key={item.q} className="py-5">
                  <h4 className="font-medium text-[var(--ink)]">{item.q}</h4>
                  <p className="mt-2 text-sm text-[var(--ink-muted)] leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Structured Multi-Column Editorial Footer */}
      <footer className="bg-[var(--ink)] text-[var(--chalk)] border-t border-[var(--ink)]">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/15">
            <div className="lg:col-span-4 space-y-4">
              <p className="font-display text-3xl font-semibold tracking-tight">Stamply</p>
              <p className="text-sm text-zinc-400 max-w-xs leading-relaxed">
                Built in Preston by people who drink the coffee. Apple Wallet and Google Wallet
                passes for independent local shops — no customer apps, no per-customer fees.
              </p>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
                Preston Pilot · PR1 · UK
              </p>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
                Product
              </p>
              <ul className="space-y-2.5 text-sm text-zinc-200">
                <li><Link href="/features" className="hover:text-[var(--accent)] transition-colors">Features</Link></li>
                <li><Link href="/how-it-works" className="hover:text-[var(--accent)] transition-colors">How it works</Link></li>
                <li><Link href="/join" className="hover:text-[var(--accent)] transition-colors">Customer join demo</Link></li>
                <li><Link href="/scanner" className="hover:text-[var(--accent)] transition-colors">Staff scanner</Link></li>
                <li><Link href="/roi" className="hover:text-[var(--accent)] transition-colors">ROI calculator</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
                Business
              </p>
              <ul className="space-y-2.5 text-sm text-zinc-200">
                <li><Link href="/sectors" className="hover:text-[var(--accent)] transition-colors">Sectors</Link></li>
                <li><Link href="/pricing" className="hover:text-[var(--accent)] transition-colors">Pricing</Link></li>
                <li><Link href="/preston" className="hover:text-[var(--accent)] transition-colors">Preston pilot</Link></li>
                <li><Link href="/faq" className="hover:text-[var(--accent)] transition-colors">FAQs</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
                Access
              </p>
              <ul className="space-y-2.5 text-sm text-zinc-200">
                <li><Link href="/login" className="hover:text-[var(--accent)] transition-colors">Sign in</Link></li>
                <li><Link href="/register" className="hover:text-[var(--accent)] transition-colors">Invite registration</Link></li>
                <li><Link href="/dashboard" className="hover:text-[var(--accent)] transition-colors">Owner dashboard</Link></li>
                <li><Link href="/admin" className="hover:text-[var(--accent)] transition-colors">Super Admin</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
                Legal
              </p>
              <ul className="space-y-2.5 text-sm text-zinc-200">
                <li><Link href="/privacy" className="hover:text-[var(--accent)] transition-colors">Privacy policy</Link></li>
                <li><Link href="/terms" className="hover:text-[var(--accent)] transition-colors">Terms &amp; conditions</Link></li>
                <li><Link href="/cookies" className="hover:text-[var(--accent)] transition-colors">Cookie policy</Link></li>
                <li><Link href="/refunds" className="hover:text-[var(--accent)] transition-colors">Refunds &amp; cancellation</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-[11px] text-zinc-400">
            <p>© 2026 Stamply. All rights reserved. No data sold. No soggy cardboard.</p>
            <p>England &amp; Wales · UK GDPR Compliant</p>
          </div>
        </div>
      </footer>
      {/* Mobile Sticky Bottom Quick Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--surface)] border-t border-[var(--ink)] grid grid-cols-3 text-xs font-medium">
        <Link href="/join" className="py-3.5 text-center border-r border-[var(--rule)] text-[var(--ink)]">
          Try Join
        </Link>
        <Link href="/scanner" className="py-3.5 text-center border-r border-[var(--rule)] text-[var(--accent)] font-semibold">
          Scanner
        </Link>
        <Link href="/register" className="py-3.5 text-center bg-[var(--ink)] text-[var(--chalk)]">
          Invite
        </Link>
      </nav>
    </div>
  );
}
