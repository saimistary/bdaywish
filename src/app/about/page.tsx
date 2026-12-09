import type { Metadata } from "next";
import Link from "next/link";
import { Heart, Shield, Sparkles } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: "About WishBloom",
  description:
    "Discover the story and values behind WishBloom: turning fleeting birthday messages into lasting digital keepsakes.",
};

export default async function AboutPage() {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader isAuthenticated={Boolean(user)} />
      <main className="flex-1 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-12">
          <div className="space-y-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B88F48]">
              Our Story
            </p>
            <h1 className="font-serif-display text-4xl font-semibold sm:text-5xl">
              Every Wish Becomes a Memory.
            </h1>
            <p className="mx-auto max-w-2xl text-base leading-relaxed text-[var(--wb-text-muted)]">
              WishBloom was created with a simple belief: the words people write
              for someone they love on their birthday deserve better than a
              scrolling chat feed. They deserve a quiet, beautiful space to bloom.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Heart,
                title: "Human & Emotional",
                text: "Designed like luxury stationery rather than noisy social media—giving every wish space to breathe.",
              },
              {
                icon: Shield,
                title: "Respectful Privacy",
                text: "Guests never need accounts, owner emails stay hidden, and hosts approve what appears publicly.",
              },
              {
                icon: Sparkles,
                title: "Accessible & Free",
                text: "Celebrations bring people together across miles and generations, so core tools stay completely free.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-6"
              >
                <card.icon className="h-6 w-6 text-[#B88F48]" />
                <h2 className="mt-4 font-serif-display text-2xl font-semibold">
                  {card.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--wb-text-muted)]">
                  {card.text}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-8 text-center">
            <h2 className="font-serif-display text-2xl font-semibold">
              Have feedback or want to collaborate?
            </h2>
            <p className="mt-2 text-sm text-[var(--wb-text-muted)]">
              We love hearing how families and teams celebrate with WishBloom.
            </p>
            <Link
              href="/contact"
              className="mt-5 inline-flex rounded-full bg-[#F4C9D8] px-6 py-2.5 text-sm font-semibold text-[#29252B]"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
