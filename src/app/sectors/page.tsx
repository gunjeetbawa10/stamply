"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Coffee,
  Dumbbell,
  Scissors,
  ShoppingBag,
  Store,
  Utensils,
} from "lucide-react";

const sectors = [
  {
    name: "Cafés & Espresso Bars",
    icon: Coffee,
    reward: "Buy 8 coffees, get 1 free",
    pitch: "Because nobody has ever actually finished a soggy cardboard punch card. Stamped in 2 seconds during the 8:30 AM rush.",
  },
  {
    name: "Barbers & Salons",
    icon: Scissors,
    reward: "Every 6th trim half price",
    pitch: "Remind Dave it's been five weeks since his last skin fade before his mum says something at Sunday lunch.",
  },
  {
    name: "Bakeries & Patisseries",
    icon: Store,
    reward: "Free pastry box after 6 visits",
    pitch: "Turn your Saturday-morning sourdough regulars into a Tuesday-lunch habit.",
  },
  {
    name: "Takeaways & Street Food",
    icon: ShoppingBag,
    reward: "Free side after 5 direct orders",
    pitch: "Stop handing 30% commission to delivery apps for customers who already know your name.",
  },
  {
    name: "Restaurants & Brunch",
    icon: Utensils,
    reward: "Free dessert or coffee after 4 visits",
    pitch: "Quiet Wednesday night? Reward the locals who actually show up when it rains.",
  },
  {
    name: "Independent Gyms",
    icon: Dumbbell,
    reward: "Free shake or guest pass every 10 check-ins",
    pitch: "Give members a better reason to show up than pure January guilt.",
  },
];

export default function SectorsPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <header className="sticky top-0 z-40 bg-[var(--paper)]/95 backdrop-blur-sm border-b border-[var(--rule)]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-display text-2xl font-semibold">
            Stamply
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Back home
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl mb-14"
        >
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
            Who it&apos;s for
          </p>
          <h1 className="font-display text-5xl sm:text-7xl font-medium tracking-[-0.03em] leading-[1.02]">
            Built for proper <em className="italic font-normal">local</em> shops.
          </h1>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sectors.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="bg-[var(--surface)] border border-[var(--ink)] p-7 flex flex-col justify-between shadow-[6px_6px_0px_#DDD6C8]"
              >
                <div>
                  <Icon className="w-6 h-6 text-[var(--accent)] mb-4" strokeWidth={1.5} />
                  <h2 className="font-display text-2xl font-medium">{s.name}</h2>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--success)] mt-2">
                    Default: {s.reward}
                  </p>
                  <p className="text-sm text-[var(--ink-muted)] mt-4 leading-relaxed">
                    {s.pitch}
                  </p>
                </div>
                <Link
                  href="/join"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink)] hover:text-[var(--accent)] underline underline-offset-4"
                >
                  Preview customer join flow <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
