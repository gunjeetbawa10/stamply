"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Coffee,
  Dumbbell,
  MapPin,
  Scissors,
  ShoppingBag,
  Stamp,
  Store,
  Utensils,
  X,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { WalletPassPreview } from "@/components/WalletPassPreview";
import { RoiCalculator } from "@/components/RoiCalculator";
import { PrestonHighStreetArt } from "@/components/PrestonHighStreetArt";
import {
  InkUnderline,
  PrintReceipt,
  RollNumber,
} from "@/components/MotionPrimitives";
import {
  ArtisanCoffeeTin,
  CardTypesDeck,
  CrispQrPoster,
  GeopushPhoneGraphic,
  UpliftChartGraphic,
} from "@/components/BespokeGraphics";
import {
  ScrollFloatGraphic,
  ScrollSpinSeal,
  ScrollStampJourney,
} from "@/components/ScrollMotionGraphics";
import { useCurrency } from "@/lib/currency";

const sectors = [
  {
    name: "Cafés",
    icon: Coffee,
    line: "Come back before the milk runs out.",
    joke: "Because nobody has ever finished a soggy cardboard punch card.",
  },
  {
    name: "Barbers",
    icon: Scissors,
    line: "The chair is booked. The card remembers.",
    joke: "Remind Dave it's been five weeks before his mum says something.",
  },
  {
    name: "Bakeries",
    icon: Store,
    line: "Bread goes stale. Regulars shouldn't.",
    joke: "Turn one Saturday sourdough person into a Tuesday lunch habit.",
  },
  {
    name: "Takeaways",
    icon: ShoppingBag,
    line: "Second direct order's on us.",
    joke: "Stop paying 30% to delivery apps for people who know your name.",
  },
  {
    name: "Restaurants",
    icon: Utensils,
    line: "Dinner for two, rewarded properly.",
    joke: "Fill rainy Wednesdays with the locals who actually love your food.",
  },
  {
    name: "Gyms & Studios",
    icon: Dumbbell,
    line: "Turn up, get stamped. Repeat.",
    joke: "Give members a better reason to show up than pure January guilt.",
  },
];

export default function HomePage() {
  const [mobileStage, setMobileStage] = useState<1 | 2 | 3>(3);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const { config } = useCurrency();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end end"],
  });

  // Smooth, zero-gap 3-beat scroll choreography for desktop hero
  const beat1Opacity = useTransform(scrollYProgress, [0, 0.28, 0.38], [1, 1, 0]);
  const beat1Y = useTransform(scrollYProgress, [0, 0.38], [0, -24]);
  const beat1Scale = useTransform(scrollYProgress, [0, 0.38], [1, 0.9]);
  const beat1Rotate = useTransform(scrollYProgress, [0, 0.38], [0, -6]);

  const beat2Opacity = useTransform(scrollYProgress, [0.32, 0.42, 0.62, 0.72], [0, 1, 1, 0]);
  const beat2Y = useTransform(scrollYProgress, [0.32, 0.42, 0.72], [20, 0, -20]);
  const beat2Scale = useTransform(scrollYProgress, [0.32, 0.5, 0.72], [0.94, 1, 0.95]);

  const beat3Opacity = useTransform(scrollYProgress, [0.66, 0.76, 1], [0, 1, 1]);
  const beat3Y = useTransform(scrollYProgress, [0.66, 0.78], [22, 0]);
  const beat3Scale = useTransform(scrollYProgress, [0.66, 0.78], [0.94, 1]);

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] overflow-x-clip pb-16 lg:pb-0">
      <SiteHeader />

      {/* MOBILE HERO (< 1024px): Clean stacked flow with 3-stage interactive switcher */}
      <section className="lg:hidden px-5 pt-8 pb-12 space-y-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
            Built in Preston · Apple &amp; Google Wallet
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.03]">
            Paper cards die in the <InkUnderline>wash.</InkUnderline>
          </h1>
          <p className="mt-4 text-base text-[var(--ink-muted)] leading-relaxed">
            Your regulars didn&apos;t stop loving you. Their punch card just drowned on a 40°
            spin cycle. Put it in Apple &amp; Google Wallet instead — zero apps.
          </p>
        </div>

        <div className="grid grid-cols-3 border-2 border-[var(--ink)] bg-[var(--surface)] text-[11px] font-mono uppercase">
          <button
            type="button"
            onClick={() => setMobileStage(1)}
            className={`py-2.5 text-center transition-colors cursor-pointer ${
              mobileStage === 1
                ? "bg-[var(--ink)] text-[var(--chalk)]"
                : "text-[var(--ink-muted)]"
            }`}
          >
            01 Coffee Tin
          </button>
          <button
            type="button"
            onClick={() => setMobileStage(2)}
            className={`py-2.5 text-center border-x-2 border-[var(--ink)] transition-colors cursor-pointer ${
              mobileStage === 2
                ? "bg-[var(--ink)] text-[var(--chalk)]"
                : "text-[var(--ink-muted)]"
            }`}
          >
            02 QR Stand
          </button>
          <button
            type="button"
            onClick={() => setMobileStage(3)}
            className={`py-2.5 text-center transition-colors cursor-pointer ${
              mobileStage === 3
                ? "bg-[var(--accent)] text-[var(--chalk)]"
                : "text-[var(--ink-muted)]"
            }`}
          >
            03 Wallet
          </button>
        </div>

        <div className="flex justify-center pt-2">
          {mobileStage === 1 && <ArtisanCoffeeTin />}
          {mobileStage === 2 && <CrispQrPoster />}
          {mobileStage === 3 && <WalletPassPreview />}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <Link
            href="/create"
            className="py-3 px-4 bg-[var(--accent)] text-[var(--chalk)] text-sm font-medium text-center"
          >
            Create your loyalty card in one minute
          </Link>
          <Link
            href="/join"
            className="py-3 px-4 border-2 border-[var(--ink)] bg-[var(--surface)] text-[var(--ink)] text-sm font-medium text-center"
          >
            Try /join demo
          </Link>
        </div>
        <p className="font-mono text-[11px] text-[var(--ink-muted)] text-center">
          14 days free on paid plans · No card needed · No setup fee
        </p>
      </section>

      {/* DESKTOP SCROLL-MORPHING HERO (>= 1024px) */}
      <section ref={heroRef} className="hidden lg:block relative h-[210vh]">
        <div className="sticky top-16 h-[calc(100vh-4rem)] flex items-center overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 w-full grid lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy Stage */}
            <div className="lg:col-span-6 relative min-h-[340px]">
              {/* Beat 1 */}
              <motion.div
                style={reduced ? undefined : { opacity: beat1Opacity, y: beat1Y }}
                className="absolute inset-0 flex flex-col justify-center"
              >
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-4">
                  01 / RIP cardboard · Built in Preston
                </p>
                <h1 className="font-display text-6xl xl:text-[82px] font-medium tracking-[-0.035em] leading-[0.96]">
                  Paper cards die in the <InkUnderline>wash.</InkUnderline>
                </h1>
                <p className="mt-6 text-[18px] text-[var(--ink-muted)] max-w-[44ch] leading-relaxed">
                  Your regulars didn&apos;t stop loving you. Their punch card just drowned on a
                  40° spin cycle. Scroll to give them a card that survives laundry day.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <Link
                    href="/create"
                    className="inline-flex items-center gap-2 px-6 py-3.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium transition-colors"
                  >
                    Create your loyalty card in one minute <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/pricing"
                    className="inline-flex items-center gap-2 px-5 py-3.5 border border-[var(--ink)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--chalk)] text-sm font-medium transition-colors"
                  >
                    See pricing
                  </Link>
                </div>
                <p className="mt-5 font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  ↓ Scroll to transform
                </p>
              </motion.div>

              {/* Beat 2 */}
              <motion.div
                style={reduced ? { opacity: 0 } : { opacity: beat2Opacity, y: beat2Y }}
                className="absolute inset-0 flex flex-col justify-center"
              >
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-4">
                  02 / Zero 87MB app nonsense
                </p>
                <h2 className="font-display text-6xl xl:text-[78px] font-medium tracking-[-0.035em] leading-[0.98]">
                  Scan. Tap. <em className="italic font-normal">Done.</em>
                </h2>
                <p className="mt-6 text-[18px] text-[var(--ink-muted)] max-w-[44ch] leading-relaxed">
                  No app download. No password needing a capital letter, a number, and a
                  childhood regret. Just name, email, and 30 seconds at the till.
                </p>
                <div className="mt-7 flex items-center gap-3">
                  <Link
                    href="/join"
                    className="inline-flex items-center gap-2 px-6 py-3.5 border-2 border-[var(--ink)] bg-[var(--surface)] text-sm font-medium hover:bg-[var(--ink)] hover:text-[var(--chalk)] transition-colors"
                  >
                    Try the live /join screen <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>

              {/* Beat 3 */}
              <motion.div
                style={reduced ? { opacity: 0 } : { opacity: beat3Opacity, y: beat3Y }}
                className="absolute inset-0 flex flex-col justify-center"
              >
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--success)] mb-4">
                  03 / Apple Wallet &amp; Google Wallet
                </p>
                <h2 className="font-display text-6xl xl:text-[78px] font-medium tracking-[-0.035em] leading-[0.98]">
                  Lives in their <em className="italic font-normal">Wallet.</em>
                </h2>
                <p className="mt-6 text-[18px] text-[var(--ink-muted)] max-w-[44ch] leading-relaxed">
                  Sits right next to their bank card. Stamped in two seconds. Nudges lapsed
                  regulars before they cheat on you with another flat white.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href="/create"
                    className="inline-flex items-center gap-2 px-6 py-3.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium transition-colors"
                  >
                    Create your loyalty card in one minute <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 px-6 py-3.5 border border-[var(--ink)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--chalk)] text-sm font-medium transition-colors"
                  >
                    Owner dashboard
                  </Link>
                </div>
              </motion.div>
            </div>

            {/* Right Visual Stage */}
            <div className="lg:col-span-6 relative h-[480px] flex items-center justify-center">
              {/* Visual 1: Bespoke Artisan Coffee Tin + Lost Paper Card */}
              <motion.div
                style={
                  reduced
                    ? undefined
                    : { opacity: beat1Opacity, scale: beat1Scale, rotate: beat1Rotate }
                }
                className="absolute w-full flex justify-center"
              >
                <ArtisanCoffeeTin />
              </motion.div>

              {/* Visual 2: Crisp Counter QR Stand */}
              <motion.div
                style={reduced ? { opacity: 0 } : { opacity: beat2Opacity, scale: beat2Scale }}
                className="absolute w-full flex justify-center"
              >
                <CrispQrPoster />
              </motion.div>

              {/* Visual 3: Interactive 3D-Tilt Wallet Pass */}
              <motion.div
                style={reduced ? { opacity: 0 } : { opacity: beat3Opacity, scale: beat3Scale }}
                className="absolute w-full"
              >
                <WalletPassPreview />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Rolling Numbers Strip (Shop Ink) */}
      <section className="border-t-2 border-b-2 border-[var(--ink)] bg-[var(--ink)] text-[var(--chalk)]">
        <div className="max-w-7xl mx-auto px-6 py-9 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <p className="font-mono text-3xl sm:text-5xl font-semibold">
              <RollNumber value={0} />
            </p>
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400 mt-1.5">
              Customer apps to download
            </p>
          </div>
          <div>
            <p className="font-mono text-3xl sm:text-5xl font-semibold">
              <RollNumber value={2} suffix=" sec" />
            </p>
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400 mt-1.5">
              To add a stamp at the till
            </p>
          </div>
          <div>
            <p className="font-mono text-3xl sm:text-5xl font-semibold">
              <RollNumber value={0} prefix={config.symbol} />
            </p>
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400 mt-1.5">
              Per-customer fees, ever
            </p>
          </div>
          <div>
            <p className="font-mono text-3xl sm:text-5xl font-semibold">
              <RollNumber value={100} suffix="%" />
            </p>
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400 mt-1.5">
              Your data, exportable any time
            </p>
          </div>
        </div>
      </section>

      {/* Postal-Red Marquee Band */}
      <div
        aria-hidden="true"
        className="border-b-2 border-[var(--ink)] bg-[var(--accent)] text-[var(--chalk)] overflow-hidden py-3"
      >
        <motion.div
          animate={reduced ? undefined : { x: ["0%", "-50%"] }}
          transition={{ repeat: Infinity, duration: 28, ease: "linear" }}
          className="flex whitespace-nowrap gap-10 font-mono text-xs uppercase tracking-[0.2em]"
        >
          <span>Stamp it. Keep it. Come back.</span>
          <span>•</span>
          <span>Apple Wallet &amp; Google Wallet</span>
          <span>•</span>
          <span>Zero soggy cardboard</span>
          <span>•</span>
          <span>Built in Preston PR1</span>
          <span>•</span>
          <span>Measured uplift, not guesses</span>
          <span>•</span>
          <span>Stamp it. Keep it. Come back.</span>
          <span>•</span>
          <span>Apple Wallet &amp; Google Wallet</span>
          <span>•</span>
          <span>Zero soggy cardboard</span>
          <span>•</span>
          <span>Built in Preston PR1</span>
          <span>•</span>
          <span>Measured uplift, not guesses</span>
        </motion.div>
      </div>

      {/* Scroll-Driven 8-Stamp Journey (Mobile & Desktop) */}
      <ScrollStampJourney />

      {/* Interactive Card Types Showcase (Matches & Beats TAPPI) */}
      <section className="border-b border-[var(--rule)] bg-[var(--paper)]">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="max-w-2xl mb-14">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
              Every card format · One flat platform
            </p>
            <h2 className="font-display text-4xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
              Start with stamps. Grow into <em className="italic font-normal">prepaid</em> packs.
            </h2>
            <p className="mt-4 text-lg text-[var(--ink-muted)] leading-relaxed">
              Whether you run a single espresso bar or three busy barbershops, pick the card
              mechanic that fits your counter — including the Preston Shared Neighbourhood Card.
            </p>
          </div>
          <CardTypesDeck />
        </div>
      </section>

      {/* Alternating Editorial Showcase 1: Geopush Lock Screen */}
      <section className="border-b border-[var(--rule)] bg-[var(--surface)]">
        <div className="max-w-7xl mx-auto px-6 py-24 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
              Nearby lock-screen reminders
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.04]">
              A gentle tap on the shoulder as they walk past your{" "}
              <em className="italic font-normal">window.</em>
            </h2>
            <p className="text-[17px] text-[var(--ink-muted)] leading-relaxed max-w-[50ch]">
              Add your shop&apos;s coordinates to the pass. When a regular walks nearby, their
              card surfaces right on their lock screen (whenever Apple or Google decides it&apos;s
              a good moment) — zero SMS costs, zero intrusive spam.
            </p>
            <ul className="space-y-2.5 text-sm pt-2">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[var(--success)]" strokeWidth={2} />
                Up to 3 geopush points on Growth, up to 10 on Pro
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[var(--success)]" strokeWidth={2} />
                Lapsed alerts flag regulars missing 21+ days automatically
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[var(--success)]" strokeWidth={2} />
                100% opt-in messaging compliant with UK GDPR
              </li>
            </ul>
            <div className="pt-2">
              <Link
                href="/features"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink)] hover:text-[var(--accent)] underline underline-offset-4"
              >
                Explore all features <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <ScrollFloatGraphic offset={24}>
              <GeopushPhoneGraphic />
            </ScrollFloatGraphic>
          </div>
        </div>
      </section>

      {/* Alternating Editorial Showcase 2: Measured Uplift (Our Moat) */}
      <section className="border-b border-[var(--rule)] bg-[var(--paper)]">
        <div className="max-w-7xl mx-auto px-6 py-24 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <ScrollFloatGraphic offset={22}>
              <UpliftChartGraphic />
            </ScrollFloatGraphic>
          </div>
          <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--success)]">
              Measured uplift · Not vanity metrics
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.04]">
              Don&apos;t guess if it worked. <em className="italic font-normal">Prove</em> it.
            </h2>
            <p className="text-[17px] text-[var(--ink-muted)] leading-relaxed max-w-[50ch]">
              Other platforms brag about &ldquo;impressions&rdquo; and count customers who were
              walking in anyway. Stamply automatically holds back a random 10% control group on
              win-back campaigns so you see the true extra return rate.
            </p>
            <p className="text-[17px] text-[var(--ink-muted)] leading-relaxed max-w-[50ch]">
              Plus rotating 60-second anti-fraud QR codes and staff shift logs mean nobody gets
              six free flat whites stamped by their mate.
            </p>
          </div>
        </div>
      </section>

      {/* Animated Printed Thermal Receipt Proof */}
      <section className="border-b-2 border-[var(--ink)] bg-[var(--surface)]">
        <div className="max-w-7xl mx-auto px-6 py-24 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 border border-[var(--ink)] bg-[var(--paper)] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] shadow-[3px_3px_0px_#17181B]">
              <span className="w-2 h-2 rounded-full bg-[var(--success)]" />
              Monday morning owner summary
            </div>
            <h2 className="font-display text-4xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
              Proof that reads like a <em className="italic font-normal">till</em> receipt.
            </h2>
            <p className="text-[18px] text-[var(--ink-muted)] max-w-[48ch] leading-relaxed">
              Every Monday, owners get one plain-English summary in pounds (£). Returning
              regulars, rewards redeemed, estimated net return, and optional CSV liability
              reports your accountant will actually thank you for.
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
                className="inline-flex items-center gap-2 px-5 py-3 border border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] text-sm font-medium hover:bg-[var(--ink)] hover:text-[var(--chalk)] transition-colors"
              >
                Open live dashboard
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ScrollFloatGraphic offset={20}>
              <PrintReceipt />
            </ScrollFloatGraphic>
          </div>
        </div>
      </section>

      {/* 3-Column Blunt Comparison */}
      <section id="compare" className="bg-[var(--paper)] border-b border-[var(--rule)]">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="max-w-2xl mb-14">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
              The honest bit
            </p>
            <h2 className="font-display text-4xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
              Paper gets washed. Custom apps get <em className="italic font-normal">deleted.</em>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 border-2 border-[var(--ink)] divide-y-2 md:divide-y-0 md:divide-x-2 divide-[var(--ink)] shadow-[8px_8px_0px_#DDD6C8]">
            <div className="p-8 bg-[var(--paper)]">
              <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)] mb-5">
                Paper punch cards
              </p>
              <ul className="space-y-3.5 text-sm text-[var(--ink-muted)]">
                <li className="flex gap-2.5"><X className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" /> Left in coat pockets, then washed</li>
                <li className="flex gap-2.5"><X className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" /> Zero clue who stopped visiting</li>
                <li className="flex gap-2.5"><X className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" /> Easy for mates to stamp 6 freebies</li>
                <li className="flex gap-2.5"><X className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" /> Cannot nudge lapsed regulars</li>
              </ul>
            </div>

            <div className="p-8 bg-[var(--paper)]">
              <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)] mb-5">
                Custom loyalty app
              </p>
              <ul className="space-y-3.5 text-sm text-[var(--ink-muted)]">
                <li className="flex gap-2.5"><X className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" /> 87MB download at a busy till</li>
                <li className="flex gap-2.5"><X className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" /> Password reset rage in the queue</li>
                <li className="flex gap-2.5"><X className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" /> Deleted within 48 hours</li>
                <li className="flex gap-2.5"><X className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" /> Expensive to build and maintain</li>
              </ul>
            </div>

            <div className="p-8 bg-[var(--surface)]">
              <p className="font-mono text-xs uppercase tracking-wider text-[var(--success)] font-semibold mb-5">
                Stamply Wallet pass
              </p>
              <ul className="space-y-3.5 text-sm text-[var(--ink)]">
                <li className="flex gap-2.5"><Check className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" /> Scan QR → Name &amp; email → Wallet</li>
                <li className="flex gap-2.5"><Check className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" /> Rotating anti-fraud staff scanner</li>
                <li className="flex gap-2.5"><Check className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" /> Measured uplift &amp; 21-day lapsed alerts</li>
                <li className="flex gap-2.5"><Check className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" /> Free starter tier · £0 per-customer fees</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Sectors Grid with Stamp-Row Hover */}
      <section className="border-b border-[var(--rule)] bg-[var(--surface)]">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)] mb-3">
                Built for local high streets
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.02em]">
                Proper shops. Not tech jargon.
              </h2>
            </div>
            <Link
              href="/sectors"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink)] hover:text-[var(--accent)] underline underline-offset-4"
            >
              View all sectors <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[var(--ink)]">
            {sectors.map((s) => {
              const Icon = s.icon;
              return (
                <Link
                  key={s.name}
                  href="/sectors"
                  className="group p-8 border-r border-b border-[var(--ink)] bg-[var(--paper)] hover:bg-[var(--surface)] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <Icon className="w-5 h-5 text-[var(--accent)]" strokeWidth={1.5} />
                      {/* Mini stamp dots that fill on hover */}
                      <div className="flex gap-1" aria-hidden="true">
                        {[0, 1, 2, 3].map((dot) => (
                          <span
                            key={dot}
                            className="w-2 h-2 rounded-full border border-[var(--ink)] group-hover:bg-[var(--accent)] group-hover:border-[var(--accent)] transition-colors"
                            style={{ transitionDelay: `${dot * 45}ms` }}
                          />
                        ))}
                      </div>
                    </div>
                    <h3 className="font-display text-2xl font-medium text-[var(--ink)]">
                      {s.name}
                    </h3>
                    <p className="text-sm font-medium text-[var(--ink)] mt-2">{s.line}</p>
                    <p className="text-sm text-[var(--ink-muted)] mt-1.5 leading-relaxed">
                      {s.joke}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)] group-hover:text-[var(--accent)]">
                    See how it works <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ROI Calculator */}
      <section id="calculator" className="border-b border-[var(--rule)] bg-[var(--paper)]">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="max-w-2xl mb-10">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
              Do the maths
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.02em]">
              What&apos;s a regular worth to your till?
            </h2>
            <p className="mt-3 text-base text-[var(--ink-muted)]">
              Slide to match your weekly visits and average spend. No invented 400% claims —
              just plain pounds.
            </p>
          </div>
          <RoiCalculator />
        </div>
      </section>

      {/* Preston Local Proof Section */}
      <section className="border-b border-[var(--rule)] bg-[var(--surface)]">
        <div className="max-w-7xl mx-auto px-6 py-24 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
              <MapPin className="w-3.5 h-3.5" strokeWidth={1.5} /> Built in Preston · PR1
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.04]">
              Built in Preston. Yes, <em className="italic font-normal">Preston.</em>
            </h2>
            <p className="text-[17px] text-[var(--ink-muted)] leading-relaxed">
              We&apos;re a small local team who actually drink the coffee. For our first pilot
              shops, we&apos;ll walk into your shop, drop off the printed A5 QR stand, set up
              your staff scanner in 15 minutes, and check back in a week later.
            </p>
            <div className="p-4 border border-dashed border-[var(--ink)] bg-[var(--paper)] text-xs text-[var(--ink-muted)]">
              <strong className="text-[var(--ink)]">Pilot Cohort Open:</strong> Our first
              Preston pilot shops are being onboarded now — no fake testimonials or stock
              photos. Want to be one of the first 25?
            </div>
            <div className="pt-2">
              <Link
                href="/preston"
                className="inline-flex items-center gap-2 px-5 py-3 border-2 border-[var(--ink)] text-sm font-medium hover:bg-[var(--ink)] hover:text-[var(--chalk)] transition-colors"
              >
                Read the Preston page <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <ScrollFloatGraphic offset={18}>
              <PrestonHighStreetArt caption="Fishergate Pilot Shops · Preston PR1" />
            </ScrollFloatGraphic>
          </div>
        </div>
      </section>

      {/* Final CTA Band */}
      <section className="bg-[var(--paper)] border-b border-[var(--ink)]">
        <div className="max-w-7xl mx-auto px-6 py-20 text-center">
          <div className="max-w-3xl mx-auto bg-[var(--surface)] border-2 border-[var(--ink)] p-8 sm:p-14 shadow-[10px_10px_0px_#17181B] relative">
            <div className="hidden sm:block absolute -top-10 -right-8">
              <ScrollSpinSeal text="FREE TRIAL · 14 DAYS" />
            </div>
            <Stamp className="w-6 h-6 text-[var(--accent)] mx-auto mb-4" strokeWidth={1.5} />
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.06]">
              Your regulars already have a wallet. Give them something to put in it.
            </h2>
            <p className="mt-4 text-base text-[var(--ink-muted)] max-w-lg mx-auto">
              Stamp your first digital card in 15 minutes. Check our flat GBP pricing or
              straight-talking FAQs anytime.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3.5">
              <Link
                href="/create"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium transition-colors"
              >
                Create your loyalty card in one minute <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 px-6 py-3.5 border-2 border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--chalk)] text-sm font-medium transition-colors"
              >
                View pricing
              </Link>
              <Link
                href="/faq"
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)] text-sm font-medium transition-colors"
              >
                Read FAQs
              </Link>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />

      {/* Mobile Sticky Bottom Quick Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--surface)] border-t-2 border-[var(--ink)] grid grid-cols-3 text-xs font-medium">
        <Link
          href="/join"
          className="py-3.5 text-center border-r border-[var(--rule)] text-[var(--ink)]"
        >
          Try Join
        </Link>
        <Link
          href="/scanner"
          className="py-3.5 text-center border-r border-[var(--rule)] text-[var(--accent)] font-semibold"
        >
          Scanner
        </Link>
        <Link
          href="/register"
          className="py-3.5 text-center bg-[var(--ink)] text-[var(--chalk)]"
        >
          Start Free
        </Link>
      </nav>
    </div>
  );
}
