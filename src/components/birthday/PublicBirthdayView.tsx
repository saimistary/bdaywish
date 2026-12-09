"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageSquareHeart,
  Pause,
  Play,
  Search,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import { BirthdayCountdown } from "@/components/birthday/BirthdayCountdown";
import { CelebrationEffects } from "@/components/birthday/CelebrationEffects";
import { WishSubmissionModal } from "@/components/birthday/WishSubmissionModal";
import { WishBloomLogo } from "@/components/brand/WishBloomLogo";
import { CelebrationMusicPlayer } from "@/lib/audio/celebration-chime";
import { DEMO_PAGE_ID } from "@/lib/data/demo-seed";
import { getThemeConfig } from "@/lib/themes";
import { formatFriendlyDate, getBirthdayCountdown } from "@/lib/utils";
import type { BirthdayPage, BirthdayPhoto, BirthdayWish } from "@/types/wishbloom";

interface PublicBirthdayViewProps {
  page: BirthdayPage;
  initialWishes: BirthdayWish[];
  initialWishesTotal: number;
  initialPhotos: BirthdayPhoto[];
}

function getPhotoSrc(photo: BirthdayPhoto): string {
  return photo.storage_path.startsWith("/demo/")
    ? photo.storage_path
    : `/api/photos/${photo.id}`;
}

function getPageMediaSrc(
  page: BirthdayPage,
  kind: "profile" | "cover"
): string | null {
  const raw = kind === "profile" ? page.profile_image : page.cover_image;
  if (!raw) return null;
  if (raw.startsWith("/demo/")) return raw;
  return `/api/pages/${page.id}/media-file?kind=${kind}`;
}

export function PublicBirthdayView({
  page,
  initialWishes,
  initialWishesTotal,
  initialPhotos,
}: PublicBirthdayViewProps) {
  const theme = getThemeConfig(page.theme);
  const accentColor = page.page_settings.accentColor || theme.accentDefault;
  const isDemo = page.id === DEMO_PAGE_ID;

  const [wishes, setWishes] = useState<BirthdayWish[]>(initialWishes);
  const [totalWishes, setTotalWishes] = useState(initialWishesTotal);
  const photos = initialPhotos;
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [loadingMore, setLoadingMore] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const playerRef = useRef<CelebrationMusicPlayer | null>(null);

  const isBirthdayToday = useMemo(
    () => getBirthdayCountdown(page.birthday_date).phase === "today",
    [page.birthday_date]
  );

  // Record a page view once on mount
  useEffect(() => {
    fetch(`/api/public/pages/${encodeURIComponent(page.slug)}/analytics`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType: "page_view" }),
    }).catch(() => undefined);
  }, [page.slug]);

  useEffect(() => {
    return () => {
      playerRef.current?.stop();
    };
  }, []);

  const toggleMusic = () => {
    if (!playerRef.current) {
      playerRef.current = new CelebrationMusicPlayer();
    }
    if (musicPlaying) {
      playerRef.current.stop();
      setMusicPlaying(false);
    } else {
      playerRef.current.start(page.page_settings.backgroundMusic);
      setMusicPlaying(true);
    }
  };

  const fetchWishes = async (opts: {
    offset: number;
    append: boolean;
    nextSearch?: string;
    nextSort?: "newest" | "oldest";
  }) => {
    setLoadingMore(true);
    try {
      const q = new URLSearchParams({
        limit: "12",
        offset: String(opts.offset),
        sort: opts.nextSort ?? sort,
      });
      const term = (opts.nextSearch ?? search).trim();
      if (term) q.set("search", term);

      const res = await fetch(
        `/api/public/pages/${encodeURIComponent(page.slug)}/wishes?${q.toString()}`
      );
      if (!res.ok) return;
      const data = await res.json();
      setTotalWishes(data.total ?? 0);
      setWishes((prev) =>
        opts.append ? [...prev, ...(data.wishes ?? [])] : (data.wishes ?? [])
      );
    } finally {
      setLoadingMore(false);
    }
  };

  const handleSubmitted = (requiresApproval: boolean) => {
    if (!requiresApproval) {
      void fetchWishes({ offset: 0, append: false });
      // Reload page data cleanly so gallery also picks up approved photos
      window.setTimeout(() => {
        window.location.reload();
      }, 1500);
    }
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight")
        setLightboxIndex((i) =>
          i === null ? null : (i + 1) % Math.max(1, photos.length)
        );
      if (e.key === "ArrowLeft")
        setLightboxIndex((i) =>
          i === null
            ? null
            : (i - 1 + Math.max(1, photos.length)) % Math.max(1, photos.length)
        );
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, photos.length]);

  const coverUrl = getPageMediaSrc(page, "cover");
  const profileUrl = getPageMediaSrc(page, "profile");
  const firstName = page.birthday_person_name.split(" ")[0] || page.birthday_person_name;
  const headline =
    page.page_settings.headline?.trim() || `Today Is All About You, ${firstName}!`;
  const personalMessage =
    page.page_settings.personalMessage?.trim() ||
    "A little place filled with love, wishes, and memories from the people who make your life special.";

  const activePhoto =
    lightboxIndex !== null ? photos[lightboxIndex] ?? null : null;

  return (
    <div
      className="min-h-screen flex flex-col transition-colors"
      style={{ backgroundColor: theme.pageBg, color: theme.textPrimary }}
    >
      <CelebrationEffects active={isBirthdayToday} colors={theme.confettiColors} />

      {/* Top minimal bar */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          borderColor: theme.cardBorder,
          backgroundColor: theme.isDark
            ? "rgba(18, 20, 32, 0.82)"
            : "rgba(255, 249, 242, 0.85)",
        }}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <WishBloomLogo size="sm" />
          <div className="flex items-center gap-2.5">
            {isDemo && (
              <span className="hidden sm:inline-flex rounded-full bg-[#DCD5F2] px-3 py-1 text-[11px] font-semibold text-[#29252B]">
                Sample Demo Celebration
              </span>
            )}
            {page.page_settings.backgroundMusic !== "none" && (
              <button
                type="button"
                onClick={toggleMusic}
                aria-label={musicPlaying ? "Pause celebration music" : "Play celebration music"}
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold cursor-pointer"
                style={{
                  borderColor: theme.cardBorder,
                  backgroundColor: theme.cardBg,
                }}
              >
                {musicPlaying ? (
                  <Pause className="h-3.5 w-3.5" style={{ color: accentColor }} />
                ) : (
                  <Play className="h-3.5 w-3.5" style={{ color: accentColor }} />
                )}
                <Volume2 className="h-3.5 w-3.5 hidden sm:inline" />
                <span>{musicPlaying ? "Pause Music" : "Play Music"}</span>
              </button>
            )}
            {page.page_settings.submissionsEnabled && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="rounded-full px-4 py-1.5 text-xs font-semibold text-[#29252B] shadow-xs cursor-pointer"
                style={{ backgroundColor: "#F4C9D8" }}
              >
                Write a Wish
              </button>
            )}
          </div>
        </div>
      </header>

      {/* HERO */}
      <section
        className="relative overflow-hidden border-b pb-14"
        style={{ background: theme.heroBg, borderColor: theme.cardBorder }}
      >
        {coverUrl && (
          <div className="relative h-52 sm:h-72 w-full overflow-hidden">
            <img
              src={coverUrl}
              alt={`${page.birthday_person_name} celebration cover`}
              className="h-full w-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background: theme.isDark
                  ? "linear-gradient(to bottom, rgba(18,20,32,0.15), rgba(18,20,32,0.85))"
                  : "linear-gradient(to bottom, rgba(255,249,242,0.05), rgba(255,249,242,0.75))",
              }}
            />
          </div>
        )}

        <div
          className={`relative mx-auto max-w-4xl px-4 sm:px-6 text-center ${
            coverUrl ? "-mt-16 sm:-mt-20" : "pt-14"
          }`}
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-5"
          >
            <div className="mx-auto flex justify-center">
              {profileUrl ? (
                <img
                  src={profileUrl}
                  alt={page.birthday_person_name}
                  className="h-28 w-28 sm:h-36 sm:w-36 rounded-full border-4 object-cover shadow-lg"
                  style={{ borderColor: accentColor, backgroundColor: theme.pageBg }}
                />
              ) : (
                <div
                  className="flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center rounded-full border-4 font-serif-display text-4xl font-semibold shadow-md"
                  style={{
                    borderColor: accentColor,
                    backgroundColor: theme.cardBg,
                    color: theme.textPrimary,
                  }}
                >
                  {firstName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold"
                style={{ backgroundColor: theme.badgeBg, color: theme.badgeText }}
              >
                <Calendar className="h-3.5 w-3.5" />
                {formatFriendlyDate(page.birthday_date)}
              </span>
              {page.age !== null && (
                <span
                  className="inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-xs font-semibold"
                  style={{ backgroundColor: theme.badgeBg, color: theme.badgeText }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Celebrating {page.age} Years
                </span>
              )}
            </div>

            <h1 className="font-serif-display text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">
              {headline}
            </h1>

            <p
              className="mx-auto max-w-2xl text-base leading-relaxed sm:text-lg"
              style={{ color: theme.textSecondary }}
            >
              {personalMessage}
            </p>

            {page.description && (
              <p
                className="mx-auto max-w-xl text-sm italic"
                style={{ color: theme.textSecondary }}
              >
                {page.description}
              </p>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              {page.page_settings.submissionsEnabled ? (
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#29252B] px-8 py-4 text-sm font-semibold text-[#FFF9F2] shadow-md hover:scale-[1.01] transition-transform cursor-pointer"
                >
                  <Heart className="h-4 w-4 text-[#F4C9D8]" />
                  Write a Birthday Wish
                </button>
              ) : (
                <span
                  className="rounded-full border px-5 py-2.5 text-xs font-medium"
                  style={{ borderColor: theme.cardBorder, color: theme.textSecondary }}
                >
                  Submissions are closed for this celebration
                </span>
              )}
            </div>

            {page.page_settings.countdownEnabled && (
              <div className="pt-4">
                <BirthdayCountdown
                  birthdayDate={page.birthday_date}
                  personName={firstName}
                  theme={theme}
                  accentColor={accentColor}
                />
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* WISHES WALL */}
      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: accentColor }}>
              <MessageSquareHeart className="h-4 w-4" />
              Birthday Wishes Wall
            </div>
            <h2 className="mt-1 font-serif-display text-3xl font-semibold sm:text-4xl">
              {totalWishes} {totalWishes === 1 ? "Heartfelt Wish" : "Heartfelt Wishes"}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-2.5 h-4 w-4"
                style={{ color: theme.textSecondary }}
              />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearch(val);
                  void fetchWishes({ offset: 0, append: false, nextSearch: val });
                }}
                placeholder="Search wishes..."
                className="rounded-full border py-2 pl-9 pr-4 text-xs outline-none"
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.cardBorder,
                  color: theme.textPrimary,
                }}
              />
            </div>

            <select
              value={sort}
              onChange={(e) => {
                const nextSort = e.target.value === "oldest" ? "oldest" : "newest";
                setSort(nextSort);
                void fetchWishes({ offset: 0, append: false, nextSort });
              }}
              aria-label="Sort wishes"
              className="rounded-full border px-4 py-2 text-xs font-medium outline-none"
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.cardBorder,
                color: theme.textPrimary,
              }}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>

        {wishes.length === 0 ? (
          <div
            className="mt-8 rounded-3xl border p-12 text-center"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
          >
            <Sparkles className="mx-auto h-8 w-8" style={{ color: accentColor }} />
            <h3 className="mt-3 font-serif-display text-2xl font-semibold">
              Be the First to Share a Wish
            </h3>
            <p className="mt-1.5 text-sm" style={{ color: theme.textSecondary }}>
              Start the celebration by leaving a thoughtful note or photograph for{" "}
              {firstName}.
            </p>
            {page.page_settings.submissionsEnabled && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="mt-5 rounded-full bg-[#F4C9D8] px-6 py-2.5 text-xs font-semibold text-[#29252B] cursor-pointer"
              >
                Write a Birthday Wish
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="mt-8 columns-1 gap-5 md:columns-2 lg:columns-3 space-y-5">
              {wishes.map((wish, idx) => (
                <article
                  key={wish.id}
                  className="break-inside-avoid rounded-3xl border p-6 shadow-xs transition-shadow hover:shadow-md"
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor:
                      idx % 3 === 0 ? accentColor : theme.cardBorder,
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-serif-display text-xl font-semibold">
                        {wish.anonymous ? "Anonymous" : wish.contributor_name}
                      </h3>
                      <p className="text-[11px]" style={{ color: theme.textSecondary }}>
                        {formatFriendlyDate(wish.created_at)}
                      </p>
                    </div>
                    {wish.relationship && (
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                        style={{
                          backgroundColor: theme.badgeBg,
                          color: theme.badgeText,
                        }}
                      >
                        {wish.relationship}
                      </span>
                    )}
                  </div>

                  <p className="mt-3.5 whitespace-pre-line text-sm leading-relaxed">
                    {wish.message}
                  </p>

                  {wish.photos && wish.photos.length > 0 && page.page_settings.publicGallery && (
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      {wish.photos.map((ph) => {
                        const globalIdx = photos.findIndex((p) => p.id === ph.id);
                        return (
                          <button
                            key={ph.id}
                            type="button"
                            onClick={() => {
                              if (globalIdx >= 0) setLightboxIndex(globalIdx);
                            }}
                            className="overflow-hidden rounded-xl border cursor-pointer"
                            style={{ borderColor: theme.cardBorder }}
                          >
                            <img
                              src={getPhotoSrc(ph)}
                              alt={`Shared by ${wish.contributor_name}`}
                              loading="lazy"
                              className="h-28 w-full object-cover hover:scale-105 transition-transform"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </article>
              ))}
            </div>

            {wishes.length < totalWishes && (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  disabled={loadingMore}
                  onClick={() =>
                    fetchWishes({ offset: wishes.length, append: true })
                  }
                  className="rounded-full border px-7 py-3 text-xs font-semibold cursor-pointer"
                  style={{
                    borderColor: theme.cardBorder,
                    backgroundColor: theme.cardBg,
                  }}
                >
                  {loadingMore ? "Loading..." : "Load More Wishes"}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* PHOTO MEMORIES GALLERY */}
      {page.page_settings.publicGallery && photos.length > 0 && (
        <section
          className="border-t py-14"
          style={{ borderColor: theme.cardBorder }}
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="space-y-1">
              <div
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ color: accentColor }}
              >
                <Camera className="h-4 w-4" />
                Photo Memories Gallery
              </div>
              <h2 className="font-serif-display text-3xl font-semibold sm:text-4xl">
                Captured Moments Together
              </h2>
            </div>

            <div className="mt-8 columns-1 gap-4 sm:columns-2 lg:columns-3 space-y-4">
              {photos.map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl border text-left cursor-pointer"
                  style={{
                    borderColor: theme.cardBorder,
                    backgroundColor: theme.cardBg,
                  }}
                >
                  <img
                    src={getPhotoSrc(photo)}
                    alt={`Memory shared by ${photo.contributor_name}`}
                    loading="lazy"
                    className="w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="flex items-center justify-between px-4 py-2.5 text-xs">
                    <span className="font-medium">
                      Shared by {photo.contributor_name || "A Friend"}
                    </span>
                    <span style={{ color: theme.textSecondary }}>View</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer
        className="mt-auto border-t py-10 text-center"
        style={{ borderColor: theme.cardBorder }}
      >
        <div className="mx-auto max-w-3xl px-4 space-y-4">
          <p className="font-serif-display text-xl font-medium">
            Made with love on WishBloom 🌸
          </p>
          <div>
            <Link
              href="/signup?next=/dashboard/create"
              className="inline-flex items-center gap-2 rounded-full border px-6 py-2.5 text-xs font-semibold transition-colors"
              style={{
                borderColor: accentColor,
                backgroundColor: theme.cardBg,
              }}
            >
              <Sparkles className="h-3.5 w-3.5" style={{ color: accentColor }} />
              Create Your Own Birthday Page
            </Link>
          </div>
        </div>
      </footer>

      {/* SUBMISSION MODAL */}
      <WishSubmissionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        slug={page.slug}
        personName={firstName}
        anonymousEnabled={page.page_settings.anonymousWishesEnabled}
        photoUploadsEnabled={page.page_settings.photoUploadsEnabled}
        confettiColors={theme.confettiColors}
        onSubmitted={handleSubmitted}
      />

      {/* FULLSCREEN LIGHTBOX */}
      {activePhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Photo lightbox"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close photo lightbox"
            className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex - 1 + photos.length) % photos.length)
                }
                aria-label="Previous photo"
                className="absolute left-3 sm:left-6 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % photos.length)
                }
                aria-label="Next photo"
                className="absolute right-3 sm:right-6 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div className="max-h-[88vh] max-w-4xl text-center">
            <img
              src={getPhotoSrc(activePhoto)}
              alt={`Memory shared by ${activePhoto.contributor_name}`}
              className="mx-auto max-h-[78vh] rounded-2xl object-contain"
            />
            <p className="mt-3 text-xs text-white/80">
              Shared by {activePhoto.contributor_name || "A Friend"} ·{" "}
              {lightboxIndex + 1} of {photos.length}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
