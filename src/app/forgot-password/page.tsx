"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, KeyRound, Mail } from "lucide-react";
import { WishBloomLogo } from "@/components/brand/WishBloomLogo";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [devResetToken, setDevResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [resetDone, setResetDone] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to process request.");
        return;
      }
      setMessage(data.message);
      if (data.devResetToken) {
        setDevResetToken(data.devResetToken);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: devResetToken, password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update password.");
        return;
      }
      setResetDone(true);
    } catch {
      setError("Network error while resetting password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-7 sm:p-9 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <WishBloomLogo size="md" />
          </div>
          <h1 className="pt-2 font-serif-display text-3xl font-semibold">
            Reset Password
          </h1>
          <p className="text-sm text-[var(--wb-text-muted)]">
            Enter your account email to receive password reset instructions.
          </p>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
            {error}
          </div>
        )}

        {resetDone ? (
          <div className="space-y-4 text-center">
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              <CheckCircle2 className="h-5 w-5" />
              <span>Your password has been updated.</span>
            </div>
            <Link
              href="/login"
              className="inline-flex w-full justify-center rounded-full bg-[#29252B] px-6 py-3 text-sm font-semibold text-[#FFF9F2]"
            >
              Return to Sign In
            </Link>
          </div>
        ) : devResetToken ? (
          <form onSubmit={handleCompleteReset} className="space-y-4">
            <div className="rounded-2xl border border-[#D6B779]/50 bg-[#FFF9F2] p-3.5 text-xs text-[#5A525F]">
              Local dev mode active (no SMTP configured). Enter a new password below to
              complete your reset immediately.
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
                New Password
              </label>
              <div className="relative mt-1.5">
                <KeyRound className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--wb-text-muted)]" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 chars with letter & number"
                  className="w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-[#D6B779]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#29252B] px-6 py-3 text-sm font-semibold text-[#FFF9F2] cursor-pointer"
            >
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRequest} className="space-y-4">
            {message && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
                {message}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--wb-text-muted)]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-[#D6B779]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#29252B] px-6 py-3 text-sm font-semibold text-[#FFF9F2] cursor-pointer"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        )}

        <p className="text-center text-xs text-[var(--wb-text-muted)]">
          <Link href="/login" className="underline">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
