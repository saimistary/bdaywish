"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, MailCheck } from "lucide-react";
import { WishBloomLogo } from "@/components/brand/WishBloomLogo";

function VerifyEmailInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const code = searchParams.get("code") || "";
  const nextPath = searchParams.get("next") || "/dashboard";
  const safeNext = nextPath.startsWith("/") ? nextPath : "/dashboard";

  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState("");

  const handleLocalVerify = async () => {
    setError("");
    setVerifying(true);
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: code || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not verify email.");
        return;
      }
      setVerified(true);
      setTimeout(() => {
        router.push(safeNext);
        router.refresh();
      }, 900);
    } catch {
      setError("Network error while verifying.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-8 text-center shadow-sm space-y-5">
      <div className="flex justify-center">
        <WishBloomLogo size="md" />
      </div>

      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F4C9D8]/60 text-[#29252B]">
        <MailCheck className="h-7 w-7" />
      </div>

      <h1 className="font-serif-display text-3xl font-semibold">
        Verify Your Email
      </h1>

      {verified ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 className="h-5 w-5" />
          <span>Email verified! Redirecting to your dashboard...</span>
        </div>
      ) : (
        <>
          <p className="text-sm leading-relaxed text-[var(--wb-text-muted)]">
            {code
              ? "Local development mode is active (no cloud email provider configured). Click below to confirm your email address and enter your dashboard."
              : "We've sent a confirmation link to your inbox. Please click the link in your email to verify your account."}
          </p>

          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          {code && (
            <button
              type="button"
              onClick={handleLocalVerify}
              disabled={verifying}
              className="w-full rounded-full bg-[#29252B] px-6 py-3 text-sm font-semibold text-[#FFF9F2] hover:bg-[#3e3741] cursor-pointer"
            >
              {verifying ? "Confirming..." : "Confirm Email & Continue"}
            </button>
          )}
        </>
      )}

      <div className="pt-2 text-xs text-[var(--wb-text-muted)]">
        <Link href={safeNext} className="underline">
          Continue to Dashboard
        </Link>{" "}
        ·{" "}
        <Link href="/login" className="underline">
          Sign In
        </Link>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="text-sm">Loading verification...</div>}>
        <VerifyEmailInner />
      </Suspense>
    </div>
  );
}
