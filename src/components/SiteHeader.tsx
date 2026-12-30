"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, Menu, X } from "lucide-react";

const navLinks = [
  { href: "/features", label: "Features" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/sectors", label: "Sectors" },
  { href: "/roi", label: "ROI" },
  { href: "/pricing", label: "Pricing" },
  { href: "/preston", label: "Preston" },
];

export function SiteHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-[var(--paper)]/95 backdrop-blur-sm border-b border-[var(--rule)]">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)]">
          Stamply
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm text-[var(--ink-muted)]">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-[var(--ink)] transition-colors">
              {link.label}
            </Link>
          ))}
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
            <span>Start free</span>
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

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[var(--rule)] bg-[var(--surface)] px-6 py-4 space-y-2">
          {[
            ...navLinks,
            { href: "/faq", label: "FAQ" },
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
  );
}
