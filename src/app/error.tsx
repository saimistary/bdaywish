"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center space-y-5">
      <h1 className="font-serif-display text-4xl font-semibold">
        Something Went Gently Wrong
      </h1>
      <p className="max-w-md text-sm text-[var(--wb-text-muted)]">
        We couldn&apos;t load this page right now. Please try refreshing.
      </p>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-full bg-[#29252B] px-6 py-2.5 text-xs font-semibold text-[#FFF9F2] cursor-pointer"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="rounded-full border border-[var(--wb-border)] px-6 py-2.5 text-xs font-semibold"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
