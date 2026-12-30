"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Coffee,
  Dumbbell,
  Scissors,
  ShoppingBag,
  Star,
  Store,
  Utensils,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const sectors = [
  {
    name: "Cafés & Espresso Bars",
    icon: Coffee,
    reward: "Buy 8 coffees, get 1 free",
    pitch: "Because nobody has ever actually finished a soggy cardboard punch card. Stamped in 2 seconds during the 8:30 AM rush.",
    tip: "Works brilliantly with quiet-afternoon double stamps (2pm–4pm).",
  },
  {
    name: "Barbers",
    icon: Scissors,
    reward: "Every 6th trim half price",
    pitch: "Remind Dave it's been five weeks since his last skin fade before his mum says something at Sunday lunch.",
    tip: "Pair with Prepaid 5-Cut Packs on Pro to bring cash in upfront.",
  },
  {
    name: "Hair & Beauty Salons",
    icon: Star,
    reward: "Free treatment on 4th visit",
    pitch: "Reward loyal clients who rebook every six weeks without discounting your brand on voucher sites.",
    tip: "Automatic Google review request after a reward redemption.",
  },
  {
    name: "Bakeries & Patisseries",
    icon: Store,
    reward: "Free pastry box after 6 visits",
    pitch: "Turn your Saturday-morning sourdough regulars into a Tuesday-lunch habit.",
    tip: "Geopush surfaces the card as regulars walk down the high street.",
  },
  {
    name: "Takeaways & Street Food",
    icon: ShoppingBag,
    reward: "Free side after 5 direct orders",
    pitch: "Stop handing 30% commission to delivery apps for customers who already know your name.",
    tip: "Drop a printed QR card into every takeaway bag to convert app buyers direct.",
  },
  {
    name: "Restaurants & Brunch",
    icon: Utensils,
    reward: "Free dessert or coffee after 4 visits",
    pitch: "Quiet Wednesday night? Reward the locals who actually show up when it rains.",
    tip: "Points-by-spend cards reward bigger group tables fairly.",
  },
  {
    name: "Independent Gyms",
    icon: Dumbbell,
    reward: "Free shake or guest pass every 10 check-ins",
    pitch: "Give members a better reason to show up than pure January guilt.",
    tip: "21-day lapsed alerts flag fading members before they cancel their direct debit.",
  },
];

export default function SectorsPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-16 sm:py-20">
        <div className="max-w-3xl mb-14">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
            Who it&apos;s built for
          </p>
          <h1 className="font-display text-5xl sm:text-7xl font-medium tracking-[-0.03em] leading-[1.02]">
            Built for proper <em className="italic font-normal">local</em> shops.
          </h1>
          <p className="mt-4 text-lg text-[var(--ink-muted)] leading-relaxed">
            Every sector comes with pre-tested reward rules, counter poster layouts, and
            staff-friendly flows.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sectors.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.name}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
                className="bg-[var(--surface)] border-2 border-[var(--ink)] p-7 flex flex-col justify-between shadow-[6px_6px_0px_#DDD6C8]"
              >
                <div>
                  <Icon className="w-6 h-6 text-[var(--accent)] mb-4" strokeWidth={1.5} />
                  <h2 className="font-display text-2xl font-medium">{s.name}</h2>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--success)] mt-2">
                    Default: {s.reward}
                  </p>
                  <p className="text-sm text-[var(--ink-muted)] mt-3 leading-relaxed">
                    {s.pitch}
                  </p>
                  <p className="mt-4 pt-3 border-t border-[var(--rule)] text-xs text-[var(--ink)]">
                    <strong className="font-mono uppercase text-[10px] text-[var(--ink-muted)] block mb-0.5">
                      Local tip
                    </strong>
                    {s.tip}
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between">
                  <Link
                    href="/join"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink)] hover:text-[var(--accent)] underline underline-offset-4"
                  >
                    Try join flow <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href="/pricing"
                    className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  >
                    See plans
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
