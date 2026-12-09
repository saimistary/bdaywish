"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Lock, Mail, User } from "lucide-react";
import { WishBloomLogo } from "@/components/brand/WishBloomLogo";

function SignupFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/dashboard";
  const safeNext = nextPath.startsWith("/") ? nextPath : "/dashboard";

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create account.");
        return;
      }

      if (data.requiresEmailVerification) {
        const params = new URLSearchParams({ next: safeNext });
        if (data.devVerificationCode) {
          params.set("code", data.devVerificationCode);
        }
        router.push(`/verify-email?${params.toString()}`);
      } else {
        router.push(safeNext);
      }
      router.refresh();
    } catch {
      setError("Network error while creating account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-7 sm:p-9 shadow-sm">
      <div className="text-center space-y-2">
        <div className="flex justify-center">
          <WishBloomLogo size="md" />
        </div>
        <h1 className="pt-2 font-serif-display text-3xl font-semibold">
          Create Your Account
        </h1>
        <p className="text-sm text-[var(--wb-text-muted)]">
          Free forever for organizing birthday pages. Guests never need to register.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
            Your Name
          </label>
          <div className="relative mt-1.5">
            <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--wb-text-muted)]" />
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Maya Lin"
              className="w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-[#D6B779]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
            Email Address
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--wb-text-muted)]" />
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-[#D6B779]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
            Password
          </label>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--wb-text-muted)]" />
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 chars with a letter & number"
              className="w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-[#D6B779]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#29252B] px-6 py-3 text-sm font-semibold text-[#FFF9F2] hover:bg-[#3e3741] disabled:opacity-60 cursor-pointer"
        >
          {loading ? "Creating account..." : "Create Free Account"}
          <ArrowRight className="h-4 w-4 text-[#D6B779]" />
        </button>
      </form>

      <p className="mt-5 text-center text-[11px] text-[var(--wb-text-muted)]">
        By signing up, you agree to our{" "}
        <Link href="/terms" className="underline">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="underline">
          Privacy Policy
        </Link>
        .
      </p>

      <p className="mt-4 text-center text-xs text-[var(--wb-text-muted)]">
        Already have an account?{" "}
        <Link
          href={`/login?next=${encodeURIComponent(safeNext)}`}
          className="font-semibold text-[var(--wb-text)] underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function SignupPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="text-sm">Loading registration...</div>}>
        <SignupFormInner />
      </Suspense>
    </div>
  );
}
