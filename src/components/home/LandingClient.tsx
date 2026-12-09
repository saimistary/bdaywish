"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarHeart,
  Camera,
  ChevronDown,
  Heart,
  Lock,
  MessageSquareHeart,
  QrCode,
  Share2,
  Sparkles,
  Users,
} from "lucide-react";
import { DEMO_WISHES } from "@/lib/data/demo-seed";

interface LandingClientProps {
  isAuthenticated: boolean;
}

const FEATURES = [
  {
    icon: Sparkles,
    title: "Personalized Birthday Pages",
    desc: "Six curated themes from Pastel Dreams to Midnight Celebration, tailored with custom headlines, photos, and heartfelt messages.",
  },
  {
    icon: Camera,
    title: "Photo Memories Gallery",
    desc: "Friends and family upload cherished photographs into a responsive masonry gallery with full-screen lightbox viewing.",
  },
  {
    icon: MessageSquareHeart,
    title: "Beautiful Birthday Wishes",
    desc: "Every heartfelt note becomes an editorial keepsake card with contributor relationships, dates, and optional anonymity.",
  },
  {
    icon: Lock,
    title: "Private Owner Dashboard",
    desc: "Approve wishes and photos before they appear publicly, edit page settings anytime, and export keepsakes as PDF or ZIP.",
  },
  {
    icon: QrCode,
    title: "QR Code & WhatsApp Sharing",
    desc: "Generate a crisp downloadable QR code for party invitations and share a ready-made WhatsApp message in one tap.",
  },
  {
    icon: CalendarHeart,
    title: "Live Birthday Countdown",
    desc: "A timezone-accurate countdown to the big day that transforms into a celebration banner when the birthday arrives.",
  },
];

const FAQS = [
  {
    q: "Do friends and family need an account to leave a wish?",
    a: "Never. Only the birthday page organizer creates an account to manage and moderate the page. Guests simply open your unique link and share their wishes and photos right away.",
  },
  {
    q: "Can I review wishes and photos before everyone sees them?",
    a: "Yes. Approval moderation is built in and enabled by default. Pending wishes and photos stay private in your Owner Dashboard until you approve them.",
  },
  {
    q: "Is WishBloom really free to use?",
    a: "Yes! Creating birthday pages, collecting wishes and photos, generating QR codes, and downloading your Birthday Memory Book PDF and photo ZIP are completely free.",
  },
  {
    q: "How can I preserve the celebration after the birthday?",
    a: "From your dashboard, download a beautifully formatted Birthday Memory Book PDF containing all approved wishes and photos, or download a ZIP archive of every approved photograph.",
  },
  {
    q: "Who can see my birthday page?",
    a: "You choose your page visibility at any time: Public, Unlisted (only accessible to people with the link), or Private (only visible to you in the dashboard).",
  },
];

export function LandingClient({ isAuthenticated }: LandingClientProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const createHref = isAuthenticated ? "/dashboard/create" : "/signup?next=/dashboard/create";

  return (
    <main className="flex-1 overflow-hidden">
      {/* HERO SECTION */}
      <section className="relative pt-14 pb-20 sm:pt-20 sm:pb-28">
        {/* Subtle floating botanical accents */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-[#F4C9D8]/30 blur-3xl" />
          <div className="absolute top-28 right-1/6 h-80 w-80 rounded-full bg-[#DCD5F2]/35 blur-3xl" />
          <motion.div
            animate={{ y: [0, -10, 0], rotate: [0, 4, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="hidden lg:block absolute top-20 left-10 rounded-2xl border border-[#F4C9D8] bg-white/80 p-2 shadow-sm"
          >
            <img src="/demo/memory-1.svg" alt="" className="h-16 w-20 rounded-xl object-cover" />
          </motion.div>
          <motion.div
            animate={{ y: [0, 12, 0], rotate: [0, -4, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="hidden lg:block absolute bottom-16 right-10 rounded-2xl border border-[#DCD5F2] bg-white/80 p-2 shadow-sm"
          >
            <img src="/demo/memory-2.svg" alt="" className="h-20 w-16 rounded-xl object-cover" />
          </motion.div>
        </div>

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-6 space-y-6 text-center lg:text-left"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-[#F4C9D8] bg-[#FFF9F2] px-4 py-1.5 text-xs font-semibold tracking-wide text-[#29252B] shadow-2xs">
                <Sparkles className="h-3.5 w-3.5 text-[#D6B779]" />
                Every wish becomes a memory
              </span>

              <h1 className="font-serif-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                Every Birthday Deserves a Thousand Beautiful Wishes.
              </h1>

              <p className="mx-auto max-w-xl text-base leading-relaxed text-[var(--wb-text-muted)] sm:text-lg lg:mx-0">
                Create a beautiful birthday page, invite your favourite people, and
                collect their messages, photographs, and memories — all in one place.
              </p>

              <div className="flex flex-col items-center gap-3.5 sm:flex-row lg:justify-start justify-center pt-2">
                <Link
                  href={createHref}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#29252B] px-7 py-3.5 text-sm font-semibold text-[#FFF9F2] shadow-md hover:bg-[#3f3942] transition-all"
                >
                  Create Your Birthday Page
                  <ArrowRight className="h-4 w-4 text-[#D6B779]" />
                </Link>
                <Link
                  href="#how-it-works"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[var(--wb-border)] bg-[var(--wb-surface)] px-7 py-3.5 text-sm font-semibold hover:border-[#D6B779] transition-colors"
                >
                  See How It Works
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 pt-2 text-xs text-[var(--wb-text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <Heart className="h-3.5 w-3.5 text-[#D6B779]" /> 100% Free to create
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-[#D6B779]" /> No guest login needed
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-[#D6B779]" /> Full owner moderation
                </span>
              </div>
            </motion.div>

            {/* HERO BIRTHDAY PAGE PREVIEW */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="lg:col-span-6"
            >
              <div className="relative mx-auto max-w-lg rounded-3xl border border-[#F4C9D8] bg-[var(--wb-surface)] p-3 shadow-xl">
                <div className="overflow-hidden rounded-2xl border border-[#efe2da] bg-[#FFF9F2] text-[#29252B]">
                  <div className="relative h-32 w-full overflow-hidden">
                    <img
                      src="/demo/sarah-cover.svg"
                      alt="Birthday celebration cover preview"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-3 right-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#77717B]">
                      Sample Preview
                    </span>
                  </div>

                  <div className="px-5 pb-5">
                    <div className="-mt-10 flex items-end gap-4">
                      <img
                        src="/demo/sarah-avatar.svg"
                        alt="Sarah Jenkins sample portrait"
                        className="h-20 w-20 rounded-full border-4 border-[#FFF9F2] bg-white object-cover shadow-md"
                      />
                      <div className="pb-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B88F48]">
                          Turning 28
                        </p>
                        <h2 className="font-serif-display text-2xl font-semibold">
                          Today Is All About You, Sarah!
                        </h2>
                      </div>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-[#77717B]">
                      A little place filled with love, wishes, and memories from the
                      people who make your life special.
                    </p>

                    <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                      {[
                        { label: "Days", val: "18" },
                        { label: "Hours", val: "06" },
                        { label: "Mins", val: "42" },
                        { label: "Secs", val: "19" },
                      ].map((unit) => (
                        <div
                          key={unit.label}
                          className="rounded-xl border border-[#F4C9D8]/70 bg-white py-2"
                        >
                          <div className="font-serif-display text-lg font-semibold text-[#29252B]">
                            {unit.val}
                          </div>
                          <div className="text-[10px] uppercase tracking-wider text-[#77717B]">
                            {unit.label}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 rounded-2xl border border-[#EFE2DA] bg-white p-3.5 shadow-2xs">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#29252B]">
                          Elena Vance
                        </span>
                        <span className="rounded-full bg-[#FCEBF1] px-2 py-0.5 text-[10px] text-[#77717B]">
                          College Roommate
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#524B56] line-clamp-2">
                        &ldquo;{DEMO_WISHES[0]?.message}&rdquo;
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <Link
                        href="/birthday/sarah-2026"
                        className="flex-1 rounded-full bg-[#F4C9D8] py-2 text-center text-xs font-semibold text-[#29252B] hover:bg-[#eebad0] transition-colors"
                      >
                        Explore Demo Page
                      </Link>
                      <Link
                        href={createHref}
                        className="rounded-full border border-[#D6B779] px-4 py-2 text-xs font-semibold text-[#29252B] hover:bg-[#FFF4E0] transition-colors"
                      >
                        Create Yours
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="border-y border-[var(--wb-border)] bg-[var(--wb-surface)] py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B88F48]">
              Simple &amp; Thoughtful
            </p>
            <h2 className="font-serif-display text-3xl font-semibold sm:text-4xl">
              How WishBloom Works
            </h2>
            <p className="text-sm text-[var(--wb-text-muted)] sm:text-base">
              Launch a bespoke birthday celebration page in under two minutes and
              let everyone contribute effortlessly.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                icon: Sparkles,
                title: "Create a Birthday Page",
                desc: "Add the birthday person's name, portrait, date, and personal note. Choose from 6 editorial themes and customize privacy settings.",
              },
              {
                step: "02",
                icon: Share2,
                title: "Share Your Unique Link",
                desc: "Send your custom link on WhatsApp, copy it to group chats, or download a matching QR code for printed invitations.",
              },
              {
                step: "03",
                icon: Heart,
                title: "Collect Wishes & Photos",
                desc: "Friends post heartfelt messages and cherished photos without signing up. Review submissions in your dashboard and export a keepsake Memory Book.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-bg)] p-7 transition-shadow hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F4C9D8]/60 text-[#29252B]">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <span className="font-serif-display text-3xl font-semibold text-[#D6B779]">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 font-serif-display text-2xl font-semibold">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--wb-text-muted)]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B88F48]">
              Crafted With Care
            </p>
            <h2 className="font-serif-display text-3xl font-semibold sm:text-4xl">
              Everything Needed for an Unforgettable Celebration
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-6 transition-all hover:border-[#D6B779]"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCD5F2]/60 text-[#29252B]">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-serif-display text-xl font-semibold">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--wb-text-muted)]">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LIVE PRODUCT PREVIEW (CLEARLY IDENTIFIED AS DEMO CONTENT) */}
      <section className="border-y border-[var(--wb-border)] bg-[var(--wb-surface-alt)] py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCD5F2] px-3 py-1 text-xs font-semibold text-[#29252B]">
                Live Demo Content — Interactive Example
              </span>
              <h2 className="font-serif-display text-3xl font-semibold sm:text-4xl">
                Experience a Live WishBloom Celebration
              </h2>
              <p className="max-w-2xl text-sm text-[var(--wb-text-muted)] sm:text-base">
                Below is a sample birthday page with fictional wishes and illustrated
                memories so you can see how guests experience WishBloom.
              </p>
            </div>
            <Link
              href="/birthday/sarah-2026"
              className="inline-flex items-center gap-2 rounded-full bg-[#29252B] px-6 py-3 text-sm font-semibold text-[#FFF9F2] hover:bg-[#3e3741] transition-colors"
            >
              Open Full Demo Page
              <ArrowRight className="h-4 w-4 text-[#D6B779]" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {DEMO_WISHES.slice(0, 3).map((wish) => (
              <article
                key={wish.id}
                className="flex flex-col justify-between rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-6 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif-display text-xl font-semibold">
                      {wish.contributor_name}
                    </span>
                    {wish.relationship && (
                      <span className="rounded-full bg-[#F4C9D8]/50 px-2.5 py-0.5 text-[11px] font-medium text-[#29252B]">
                        {wish.relationship}
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--wb-text-muted)]">
                    &ldquo;{wish.message}&rdquo;
                  </p>
                </div>
                <p className="mt-4 text-[11px] uppercase tracking-wider text-[#B88F48]">
                  Sample Demo Wish
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* WHY WISHBLOOM */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B88F48]">
                Why WishBloom
              </p>
              <h2 className="font-serif-display text-3xl font-semibold sm:text-4xl">
                Group Chats Disappear. Memories Deserve a Home.
              </h2>
              <p className="text-sm leading-relaxed text-[var(--wb-text-muted)] sm:text-base">
                Every year, thoughtful birthday messages get buried under hundreds of
                chat notifications within hours. WishBloom gathers every voice,
                inside joke, and favourite photograph into a serene, lasting digital
                keepsake that your loved one can revisit—or download as a printable
                Memory Book—for years to come.
              </p>
              <ul className="space-y-3 text-sm">
                {[
                  "Effortless for grandparents, coworkers, and friends abroad—no sign-in needed to post a wish.",
                  "Thoughtful moderation ensures surprises stay joyful and free from unwanted uploads.",
                  "Built free-first with generous exports: printable PDF Memory Book and full photo ZIP.",
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#D6B779]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <img
                src="/demo/memory-1.svg"
                alt="Sample golden hour birthday memory"
                className="rounded-3xl border border-[var(--wb-border)] shadow-sm"
              />
              <img
                src="/demo/memory-4.svg"
                alt="Sample postcard keepsake memory"
                className="mt-6 rounded-3xl border border-[var(--wb-border)] shadow-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-[var(--wb-border)] bg-[var(--wb-surface)] py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="text-center space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B88F48]">
              Questions &amp; Answers
            </p>
            <h2 className="font-serif-display text-3xl font-semibold sm:text-4xl">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg)] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#B88F48] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm leading-relaxed text-[var(--wb-text-muted)]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* CTA Banner */}
          <div className="mt-14 rounded-3xl border border-[#F4C9D8] bg-gradient-to-br from-[#FCEBF1] via-[#FFF9F2] to-[#EFEAF9] p-8 text-center text-[#29252B] shadow-sm sm:p-10">
            <h3 className="font-serif-display text-3xl font-semibold">
              Ready to Celebrate Someone Special?
            </h3>
            <p className="mx-auto mt-2 max-w-lg text-sm text-[#5A525F]">
              Create a free WishBloom page in minutes and start gathering wishes
              that will be treasured forever.
            </p>
            <Link
              href={createHref}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#29252B] px-7 py-3.5 text-sm font-semibold text-[#FFF9F2] hover:bg-[#3f3942] transition-colors"
            >
              Create Your Birthday Page
              <ArrowRight className="h-4 w-4 text-[#D6B779]" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
