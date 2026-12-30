"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, QrCode, Smartphone, Stamp, TrendingUp } from "lucide-react";

const steps = [
  {
    num: "01",
    icon: QrCode,
    title: "Print one A5 QR poster",
    desc: "Set your reward rule (e.g. buy 8, get 1 free) and your brand name. We generate a crisp counter poster ready for the till. No hardware box to rent.",
    link: { href: "/admin", label: "Create a shop profile" },
  },
  {
    num: "02",
    icon: Smartphone,
    title: "Customer scans & saves in 30 seconds",
    desc: "They point their normal phone camera, enter their name and email (phone is optional), and tap Add to Apple Wallet or Google Wallet. No 87MB app download.",
    link: { href: "/join", label: "Try the live /join page" },
  },
  {
    num: "03",
    icon: Stamp,
    title: "Staff tap Stamp in under 2 seconds",
    desc: "Keep a phone or tablet behind the counter in Scanner mode. One tap stamps the pass, updates their lock screen, and uses rotating 60-second anti-fraud codes.",
    link: { href: "/scanner", label: "Open staff scanner" },
  },
  {
    num: "04",
    icon: TrendingUp,
    title: "Owner sees net return in pounds (£)",
    desc: "No vanity graphs. Your dashboard flags regulars who haven't visited in 21+ days and estimates net extra takings after reward ingredient cost.",
    link: { href: "/dashboard", label: "Preview owner dashboard" },
  },
];

export default function HowItWorksPage() {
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
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl mb-16"
        >
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
            How it works
          </p>
          <h1 className="font-display text-5xl sm:text-7xl font-medium tracking-[-0.03em] leading-[1.02]">
            Four steps. Zero <em className="italic font-normal">IT</em> degree needed.
          </h1>
          <p className="mt-5 text-lg text-[var(--ink-muted)] max-w-[54ch]">
            If you can make a flat white or cut a fade, you can run Stamply. Everything
            works straight in the browser.
          </p>
        </motion.div>

        <div className="space-y-6">
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: i * 0.06 }}
                className="bg-[var(--surface)] border border-[var(--ink)] p-8 grid md:grid-cols-12 gap-6 items-center shadow-[6px_6px_0px_#DDD6C8]"
              >
                <div className="md:col-span-2 flex items-center gap-4">
                  <span className="font-mono text-3xl font-semibold text-[var(--accent)]">
                    {step.num}
                  </span>
                  <div className="w-12 h-12 border border-[var(--ink)] flex items-center justify-center bg-[var(--paper)]">
                    <Icon className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                </div>
                <div className="md:col-span-7">
                  <h2 className="font-display text-2xl sm:text-3xl font-medium">
                    {step.title}
                  </h2>
                  <p className="mt-2 text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
                    {step.desc}
                  </p>
                </div>
                <div className="md:col-span-3 md:text-right">
                  <Link
                    href={step.link.href}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink)] hover:text-[var(--accent)] underline underline-offset-4"
                  >
                    {step.link.label} <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
