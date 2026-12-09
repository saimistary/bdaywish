import Link from "next/link";
import { WishBloomLogo } from "@/components/brand/WishBloomLogo";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--wb-border)] bg-[var(--wb-surface)]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <WishBloomLogo size="md" />
            <p className="max-w-md text-sm leading-relaxed text-[var(--wb-text-muted)]">
              Every wish becomes a memory. Create personalized birthday pages,
              invite friends and family, and preserve heartfelt wishes and
              photographs in one timeless keepsake.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--wb-text-muted)]">
              Platform
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/how-it-works" className="hover:text-[#B88F48] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-[#B88F48] transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/birthday/sarah-2026" className="hover:text-[#B88F48] transition-colors">
                  Live Demo Page
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#B88F48] transition-colors">
                  About WishBloom
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--wb-text-muted)]">
              Support &amp; Trust
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/contact" className="hover:text-[#B88F48] transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#B88F48] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#B88F48] transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  href="/contact?topic=report-issue"
                  className="hover:text-[#B88F48] transition-colors"
                >
                  Report an Issue
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[var(--wb-border)] pt-6 text-xs text-[var(--wb-text-muted)] sm:flex-row">
          <p>© {new Date().getFullYear()} WishBloom. Free birthday memory platform.</p>
          <p>Made with warmth for unforgettable birthdays.</p>
        </div>
      </div>
    </footer>
  );
}
