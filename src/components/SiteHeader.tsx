"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Globe, Menu, X } from "lucide-react";
import { ScrollPerforationBar } from "@/components/MotionPrimitives";
import { CURRENCIES, CurrencyCode, useCurrency } from "@/lib/currency";

const navLinks = [
  { href: "/features", label: "Features" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/sectors", label: "Sectors" },
  { href: "/roi", label: "ROI" },
  { href: "/pricing", label: "Pricing" },
  { href: "/preston", label: "Preston" },
  { href: "/faq", label: "FAQ" },
];

export function SiteHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { currency, setCurrency } = useCurrency();

  return (
    <>
      <ScrollPerforationBar />
      <header className="sticky top-0 z-50 bg-[var(--paper)]/95 backdrop-blur-sm border-b border-[var(--ink)]/15">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 group"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="w-7 h-7 bg-[var(--ink)] text-[var(--chalk)] font-display text-lg font-semibold flex items-center justify-center group-hover:bg-[var(--accent)] transition-colors">
              S
            </span>
            <span className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)]">
              Stamply
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-sm">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative py-1 transition-colors ${
                    isActive
                      ? "text-[var(--ink)] font-semibold"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[var(--accent)]" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Multi-Currency Switcher (GBP / USD / EUR / CAD) */}
            <label className="inline-flex items-center gap-1 border border-[var(--rule)] hover:border-[var(--ink)] bg-[var(--surface)] px-2 py-1.5 font-mono text-[11px] text-[var(--ink)]">
              <Globe className="w-3.5 h-3.5 text-[var(--accent)] hidden sm:inline" strokeWidth={1.5} />
              <select
                aria-label="Select currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="bg-transparent focus:outline-none cursor-pointer font-mono text-[11px] font-medium"
              >
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                  <option key={code} value={code}>
                    {CURRENCIES[code].shortLabel}
                  </option>
                ))}
              </select>
            </label>

            <Link
              href="/join"
              className="hidden xl:inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider px-2.5 py-1.5 border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)] transition-colors"
            >
              Live Demo
            </Link>
            <Link
              href="/login"
              className="hidden sm:inline-block text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] px-2 py-1"
            >
              Log in
            </Link>
            <Link
              href="/create"
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-xs sm:text-sm font-medium transition-colors"
            >
              <span>Create card</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 border border-[var(--ink)] bg-[var(--surface)] text-[var(--ink)] cursor-pointer"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden overflow-hidden border-t border-[var(--ink)] bg-[var(--surface)]"
            >
              <div className="px-5 py-5 space-y-1">
                {navLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between py-2.5 text-base border-b border-[var(--rule)] ${
                      pathname === item.href
                        ? "font-semibold text-[var(--accent)]"
                        : "text-[var(--ink)]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-4 h-4 opacity-50" strokeWidth={1.5} />
                  </Link>
                ))}

                <div className="pt-3 grid grid-cols-2 gap-2 text-xs font-mono uppercase">
                  <Link
                    href="/join"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2.5 text-center border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)]"
                  >
                    Join Demo
                  </Link>
                  <Link
                    href="/scanner"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2.5 text-center border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)]"
                  >
                    Staff Scanner
                  </Link>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2.5 text-center border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)]"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2.5 text-center border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)]"
                  >
                    Super Admin
                  </Link>
                </div>

                <div className="pt-3 flex flex-col gap-2">
                  <Link
                    href="/create"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-3 bg-[var(--accent)] text-[var(--chalk)] text-sm font-medium text-center"
                  >
                    Create your loyalty card in one minute
                  </Link>
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2.5 border border-[var(--ink)] text-[var(--ink)] text-sm font-medium text-center"
                  >
                    Log in
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
