import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, QrCode, ShieldCheck, Sparkles } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "Learn how WishBloom helps you create personalized birthday pages, share unique invitation links, collect wishes and photos, and export keepsakes.",
};

export default async function HowItWorksPage() {
  const user = await getCurrentUser();
  const startHref = user ? "/dashboard/create" : "/signup?next=/dashboard/create";

  const steps = [
    {
      num: "01",
      title: "Personalize the Celebration Page",
      icon: Sparkles,
      body: "Use our 4-step wizard to add the birthday person's name, date, personal bio, profile photo, and cover image. Choose from six distinct visual themes and adjust countdown, anonymity, and moderation preferences.",
      bullets: [
        "Six curated themes with live preview before publishing",
        "Optional age display and timezone-aware countdown",
        "Custom headline and heartfelt host greeting",
      ],
    },
    {
      num: "02",
      title: "Invite Friends & Family Effortlessly",
      icon: QrCode,
      body: "Publish to receive a unique shareable URL. Share it directly on WhatsApp with a pre-formatted invitation message or download a high-resolution QR code for dinner menus and party cards.",
      bullets: [
        "One-tap WhatsApp invite message",
        "Downloadable PNG QR code",
        "Public, Unlisted, or Private visibility controls",
      ],
    },
    {
      num: "03",
      title: "Collect, Moderate & Keep Forever",
      icon: ShieldCheck,
      body: "Guests write wishes and upload photos without creating an account. Review incoming wishes and photos privately in your Owner Dashboard, then download a printable PDF Memory Book and photo ZIP archive.",
      bullets: [
        "Approve or reject wishes and photos individually",
        "Masonry gallery with full-screen lightbox",
        "Free PDF Memory Book & ZIP photo export",
      ],
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader isAuthenticated={Boolean(user)} />
      <main className="flex-1 py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B88F48]">
              Step-by-Step Guide
            </p>
            <h1 className="font-serif-display text-4xl font-semibold sm:text-5xl">
              From Idea to Keepsake in Minutes
            </h1>
            <p className="text-base text-[var(--wb-text-muted)]">
              Designed to feel effortless for hosts and joyful for every guest.
            </p>
          </div>

          <div className="mt-14 space-y-8">
            {steps.map((s) => (
              <section
                key={s.num}
                className="rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-7 sm:p-9"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F4C9D8]/60 text-[#29252B]">
                      <s.icon className="h-5 w-5" />
                    </span>
                    <span className="font-serif-display text-3xl font-semibold text-[#D6B779]">
                      Step {s.num}
                    </span>
                  </div>
                </div>
                <h2 className="mt-4 font-serif-display text-2xl font-semibold sm:text-3xl">
                  {s.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--wb-text-muted)] sm:text-base">
                  {s.body}
                </p>
                <ul className="mt-5 grid gap-2.5 sm:grid-cols-3">
                  {s.bullets.map((b) => (
                    <li
                      key={b}
                      className="flex items-start gap-2 rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg)] p-3.5 text-xs font-medium"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#B88F48]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
            <Link
              href={startHref}
              className="inline-flex items-center gap-2 rounded-full bg-[#29252B] px-7 py-3.5 text-sm font-semibold text-[#FFF9F2]"
            >
              Create Your Birthday Page
              <ArrowRight className="h-4 w-4 text-[#D6B779]" />
            </Link>
            <Link
              href="/birthday/sarah-2026"
              className="rounded-full border border-[var(--wb-border)] bg-[var(--wb-surface)] px-7 py-3.5 text-sm font-semibold hover:border-[#D6B779]"
            >
              View Live Demo Page
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
