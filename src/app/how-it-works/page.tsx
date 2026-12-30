"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, QrCode, Smartphone, Stamp, TrendingUp } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CrispQrPoster } from "@/components/BespokeGraphics";

const steps = [
  {
    num: "01",
    time: "Under 2 minutes",
    icon: QrCode,
    title: "Sign up & pick your sector template",
    desc: "Choose Café, Barber, Bakery, Takeaway, Restaurant, or Gym. We pre-fill sensible defaults so you aren't staring at a blank form.",
    link: { href: "/admin", label: "Create a shop profile" },
  },
  {
    num: "02",
    time: "Under 3 minutes",
    icon: Stamp,
    title: "Set your reward & print the A5 QR stand",
    desc: "Eight stamps, one free flat white — or points per pound. Download your ready-to-print A5 counter poster straight from the dashboard.",
    link: { href: "/dashboard", label: "Preview owner dashboard" },
  },
  {
    num: "03",
    time: "Under 30 seconds for customers",
    icon: Smartphone,
    title: "Customer scans & adds to Wallet",
    desc: "First name + email (phone optional, typo checks built in). One tap adds the signed pass straight into Apple Wallet or Google Wallet.",
    link: { href: "/join", label: "Try the live /join page" },
  },
  {
    num: "04",
    time: "Under 2 seconds per visit",
    icon: TrendingUp,
    title: "Staff tap Stamp. Owner sees net £ return.",
    desc: "Rotating 60-second anti-fraud codes, offline-tolerant scanner, lapsed-regular alerts at 21 days, and a Monday morning summary in pounds.",
    link: { href: "/scanner", label: "Open staff scanner" },
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-16 sm:py-20">
        <div className="grid lg:grid-cols-12 gap-12 items-center mb-16">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
              How it works
            </p>
            <h1 className="font-display text-5xl sm:text-7xl font-medium tracking-[-0.03em] leading-[1.02]">
              Fifteen minutes to your first <em className="italic font-normal">stamp.</em> We timed it.
            </h1>
            <p className="mt-5 text-lg text-[var(--ink-muted)] max-w-[52ch] leading-relaxed">
              No hardware boxes to lease. No IT consultant. Everything runs in the browser on
              the phone or tablet already sitting behind your counter.
            </p>
            <p className="mt-4 font-mono text-xs text-[var(--ink-muted)]">
              Times assume a phone, a printer, and a slightly tidy counter.
            </p>
          </div>
          <div className="lg:col-span-5 flex justify-center">
            <CrispQrPoster />
          </div>
        </div>

        <div className="space-y-6">
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.28, delay: i * 0.05 }}
                className="bg-[var(--surface)] border-2 border-[var(--ink)] p-7 sm:p-8 grid md:grid-cols-12 gap-6 items-center shadow-[6px_6px_0px_#DDD6C8]"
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
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--success)] mb-1">
                    {step.time}
                  </p>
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

      <SiteFooter />
    </div>
  );
}
