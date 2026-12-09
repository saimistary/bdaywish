import Link from "next/link";
import { WishBloomLogo } from "@/components/brand/WishBloomLogo";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center space-y-5">
      <WishBloomLogo size="md" />
      <h1 className="font-serif-display text-4xl font-semibold sm:text-5xl">
        Page Not Found
      </h1>
      <p className="max-w-md text-sm text-[var(--wb-text-muted)]">
        This birthday page may be set to private, or the link may have changed.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-[#29252B] px-6 py-2.5 text-xs font-semibold text-[#FFF9F2]"
        >
          Return Home
        </Link>
        <Link
          href="/birthday/sarah-2026"
          className="rounded-full border border-[var(--wb-border)] px-6 py-2.5 text-xs font-semibold"
        >
          View Demo Celebration
        </Link>
      </div>
    </div>
  );
}
