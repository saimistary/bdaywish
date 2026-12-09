import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpen,
  CalendarHeart,
  Camera,
  Download,
  Lock,
  Music,
  Palette,
  QrCode,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { THEME_LIST } from "@/lib/themes";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Explore WishBloom features: six luxury themes, masonry photo galleries, secure private storage, owner moderation, QR codes, and downloadable PDF Memory Books.",
};

export default async function FeaturesPage() {
  const user = await getCurrentUser();

  const featureGroups = [
    {
      icon: Palette,
      title: "Six Signature Themes",
      desc: "Switch anytime between Pastel Dreams, Elegant Gold, Midnight Celebration, Romantic Bloom, Minimal Elegance, and Party Pop.",
    },
    {
      icon: CalendarHeart,
      title: "Timezone-Accurate Countdown",
      desc: "Live days, hours, minutes, and seconds leading up to the birthday—plus joyful birthday-day and post-celebration states.",
    },
    {
      icon: Camera,
      title: "Masonry Photo Gallery & Lightbox",
      desc: "Drag-and-drop multi-photo uploads with magic-byte verification, responsive masonry grid, and smooth fullscreen lightbox.",
    },
    {
      icon: ShieldCheck,
      title: "Pre-Publish Moderation",
      desc: "Hold incoming wishes and photos in a private queue until you approve them. Pending or rejected uploads stay hidden from public view.",
    },
    {
      icon: BookOpen,
      title: "Downloadable Memory Book PDF",
      desc: "Compile approved birthday wishes and photographs into an editorial, WishBloom-branded PDF keepsake.",
    },
    {
      icon: Download,
      title: "One-Click Photo ZIP Archive",
      desc: "Export every approved photograph from the celebration in a clean ZIP folder with contributor labels.",
    },
    {
      icon: QrCode,
      title: "QR Codes & WhatsApp Invites",
      desc: "Generate scannable PNG QR codes for printed table cards and send pre-filled WhatsApp invitations in one tap.",
    },
    {
      icon: Music,
      title: "Optional Gentle Chime",
      desc: "Visitors have manual play and pause controls for an optional celebratory music-box chime—never forced autoplay.",
    },
    {
      icon: Search,
      title: "Search, Filter & Sort",
      desc: "Guests and owners can search wishes by name, relationship, or keyword and sort chronologically.",
    },
    {
      icon: Lock,
      title: "Privacy-First Architecture",
      desc: "No guest account required, owner emails are never exposed publicly, and private storage prevents direct scraping.",
    },
    {
      icon: Share2,
      title: "Dynamic Open Graph Previews",
      desc: "Every published birthday page generates tailored social sharing titles and descriptions.",
    },
    {
      icon: Sparkles,
      title: "100% Free Core Experience",
      desc: "No paywalls, no locked themes, and no subscription gates—celebrate generously without limits.",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader isAuthenticated={Boolean(user)} />
      <main className="flex-1 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B88F48]">
              Platform Capabilities
            </p>
            <h1 className="font-serif-display text-4xl font-semibold sm:text-5xl">
              Crafted for Emotional, Memorable Birthdays
            </h1>
            <p className="text-base text-[var(--wb-text-muted)]">
              Thoughtful details for both hosts and contributors, backed by strict
              privacy and security controls.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featureGroups.map((item) => (
              <div
                key={item.title}
                className="rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-6"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4C9D8]/60 text-[#29252B]">
                  <item.icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 font-serif-display text-xl font-semibold">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--wb-text-muted)]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Theme Palette Showcase */}
          <section className="mt-20">
            <div className="text-center space-y-2">
              <h2 className="font-serif-display text-3xl font-semibold">
                Six Bespoke Celebration Themes
              </h2>
              <p className="text-sm text-[var(--wb-text-muted)]">
                Each theme is carefully balanced for legibility, contrast, and emotion.
              </p>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {THEME_LIST.map((theme) => (
                <div
                  key={theme.id}
                  className="rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-5"
                >
                  <div
                    className="h-24 rounded-2xl border border-black/5 p-4 flex items-end justify-between"
                    style={{ background: theme.heroBg, color: theme.textPrimary }}
                  >
                    <span className="font-serif-display text-lg font-semibold">
                      {theme.name}
                    </span>
                    <div className="flex gap-1.5">
                      {theme.previewSwatches.map((hex) => (
                        <span
                          key={hex}
                          className="h-4 w-4 rounded-full border border-black/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 text-sm font-medium">{theme.subtitle}</p>
                  <p className="mt-1 text-xs text-[var(--wb-text-muted)]">
                    {theme.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <div className="mt-14 text-center">
            <Link
              href={user ? "/dashboard/create" : "/signup?next=/dashboard/create"}
              className="inline-flex items-center gap-2 rounded-full bg-[#29252B] px-7 py-3.5 text-sm font-semibold text-[#FFF9F2]"
            >
              Start Creating for Free
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
