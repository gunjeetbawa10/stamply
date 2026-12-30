"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, ShieldCheck, Store } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { setDemoSession } from "@/lib/store";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        if (supabase) {
          const { error: authErr } = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          if (authErr) throw authErr;
          router.push("/dashboard");
          return;
        }
      }
      const isAdmin = email.toLowerCase().includes("admin");
      setDemoSession({
        id: isAdmin ? "admin-1" : "merchant-1",
        email: email || "demo@stamply.co.uk",
        fullName: isAdmin ? "Super Admin" : "Shop Owner",
        role: isAdmin ? "super_admin" : "merchant",
        businessId: isAdmin ? null : "biz-amber-roast",
      });
      router.push(isAdmin ? "/admin" : "/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to sign in.");
    } finally {
      setLoading(false);
    }
  };

  const quickEnter = (role: "super_admin" | "merchant") => {
    setDemoSession({
      id: role === "super_admin" ? "admin-1" : "merchant-1",
      email: role === "super_admin" ? "admin@stamply.co.uk" : "owner@millandbean.co.uk",
      fullName: role === "super_admin" ? "Super Admin" : "Shop Owner",
      role,
      businessId: role === "super_admin" ? null : "biz-amber-roast",
    });
    router.push(role === "super_admin" ? "/admin" : "/dashboard");
  };

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <SiteHeader />
      <main className="flex-1 flex flex-col justify-center items-center px-6 py-12">
        <div className="w-full max-w-md bg-[var(--surface)] border-2 border-[var(--ink)] p-8 shadow-[8px_8px_0px_#DDD6C8]">
        <h1 className="font-display text-3xl font-medium">Sign in</h1>
        <p className="text-sm text-[var(--ink-muted)] mt-1">
          Access your loyalty dashboard, scanner, or invite console.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--ink)] mb-1.5">
              Email address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@yourshop.co.uk"
              className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--ink)] mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
            />
          </div>

          {error && (
            <p className="text-xs text-[var(--accent)] border border-[var(--accent)] px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Signing in…" : "Sign in"} <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-[var(--rule)]">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] mb-3 text-center">
            Quick demo access
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => quickEnter("super_admin")}
              className="flex items-center justify-center gap-1.5 py-2.5 border border-[var(--ink)] text-xs font-medium text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--chalk)] transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.5} /> Super Admin
            </button>
            <button
              type="button"
              onClick={() => quickEnter("merchant")}
              className="flex items-center justify-center gap-1.5 py-2.5 border border-[var(--rule)] text-xs font-medium text-[var(--ink)] hover:border-[var(--ink)] transition-colors cursor-pointer"
            >
              <Store className="w-3.5 h-3.5" strokeWidth={1.5} /> Owner View
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[var(--ink-muted)]">
          Have an invite code?{" "}
          <Link href="/register" className="text-[var(--accent)] hover:underline inline-flex items-center gap-1">
            <Lock className="w-3 h-3" strokeWidth={1.5} /> Register here
          </Link>
        </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
