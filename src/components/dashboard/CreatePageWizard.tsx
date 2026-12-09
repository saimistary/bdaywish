"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  ImagePlus,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { QrCodeCard } from "@/components/ui/QrCodeCard";
import { THEME_LIST, getThemeConfig } from "@/lib/themes";
import { getBirthdayPageUrl, getWhatsAppShareUrl } from "@/lib/utils";
import type {
  BackgroundMusicOption,
  BirthdayPage,
  BirthdayThemeId,
  PageVisibility,
} from "@/types/wishbloom";

export function CreatePageWizard() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [previewOpen, setPreviewOpen] = useState(false);

  // Step 1
  const [personName, setPersonName] = useState("");
  const [birthdayDate, setBirthdayDate] = useState("");
  const [age, setAge] = useState("");
  const [description, setDescription] = useState("");
  const [profileFile, setProfileFile] = useState<File | null>(null);
  const [profilePreview, setProfilePreview] = useState<string>("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string>("");

  // Step 2
  const [theme, setTheme] = useState<BirthdayThemeId>("pastel-dreams");

  // Step 3
  const [headline, setHeadline] = useState("");
  const [personalMessage, setPersonalMessage] = useState("");
  const [accentColor, setAccentColor] = useState("#D6B779");
  const [customSlug, setCustomSlug] = useState("");
  const [countdownEnabled, setCountdownEnabled] = useState(true);
  const [anonymousWishesEnabled, setAnonymousWishesEnabled] = useState(true);
  const [photoUploadsEnabled, setPhotoUploadsEnabled] = useState(true);
  const [requireApproval, setRequireApproval] = useState(true);
  const [publicGallery, setPublicGallery] = useState(true);
  const [backgroundMusic, setBackgroundMusic] =
    useState<BackgroundMusicOption>("none");
  const [visibility, setVisibility] = useState<PageVisibility>("public");

  // Step 4 / submission
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");
  const [createdPage, setCreatedPage] = useState<BirthdayPage | null>(null);
  const [copied, setCopied] = useState(false);

  const selectedTheme = getThemeConfig(theme);

  const handleThemeSelect = (id: BirthdayThemeId) => {
    setTheme(id);
    const cfg = getThemeConfig(id);
    setAccentColor(cfg.accentDefault);
  };

  const handleFilePick = (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: "profile" | "cover"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please select a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Image must be 8MB or smaller.");
      return;
    }
    setError("");
    const preview = URL.createObjectURL(file);
    if (kind === "profile") {
      setProfileFile(file);
      setProfilePreview(preview);
    } else {
      setCoverFile(file);
      setCoverPreview(preview);
    }
  };

  const goNext = () => {
    setError("");
    if (step === 1) {
      if (!personName.trim()) {
        setError("Please enter the birthday person's name.");
        return;
      }
      if (!birthdayDate) {
        setError("Please select the birthday date.");
        return;
      }
      if (!headline.trim()) {
        setHeadline(`Today Is All About You, ${personName.trim().split(" ")[0]}!`);
      }
      if (!personalMessage.trim()) {
        setPersonalMessage(
          "A little place filled with love, wishes, and memories from the people who make your life special."
        );
      }
      setStep(2);
      return;
    }
    if (step === 2) {
      setStep(3);
    }
  };

  const handlePublish = async () => {
    setError("");
    setPublishing(true);
    try {
      const parsedAge = age.trim() === "" ? null : Number(age);
      const res = await fetch("/api/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          birthday_person_name: personName.trim(),
          birthday_date: birthdayDate,
          age: Number.isFinite(parsedAge) ? parsedAge : null,
          description: description.trim(),
          slug: customSlug.trim() ? customSlug.trim().toLowerCase() : undefined,
          theme,
          visibility,
          page_settings: {
            headline: headline.trim(),
            personalMessage: personalMessage.trim(),
            accentColor,
            countdownEnabled,
            anonymousWishesEnabled,
            photoUploadsEnabled,
            requireApproval,
            publicGallery,
            submissionsEnabled: true,
            backgroundMusic,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to publish birthday page.");
        return;
      }

      let finalPage: BirthdayPage = data.page;

      if (profileFile) {
        const fd = new FormData();
        fd.append("kind", "profile");
        fd.append("file", profileFile);
        const up = await fetch(`/api/pages/${finalPage.id}/media`, {
          method: "POST",
          body: fd,
        });
        if (up.ok) {
          const upData = await up.json();
          finalPage = upData.page;
        }
      }

      if (coverFile) {
        const fd = new FormData();
        fd.append("kind", "cover");
        fd.append("file", coverFile);
        const up = await fetch(`/api/pages/${finalPage.id}/media`, {
          method: "POST",
          body: fd,
        });
        if (up.ok) {
          const upData = await up.json();
          finalPage = upData.page;
        }
      }

      setCreatedPage(finalPage);
      setStep(4);
    } catch {
      setError("Network error while publishing your birthday page.");
    } finally {
      setPublishing(false);
    }
  };

  const liveOrigin =
    typeof window !== "undefined" ? window.location.origin : undefined;
  const pageUrl = createdPage
    ? getBirthdayPageUrl(createdPage.slug, liveOrigin)
    : "";

  const copyLink = async () => {
    if (!pageUrl) return;
    await navigator.clipboard.writeText(pageUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-3xl font-semibold sm:text-4xl">
            Create a Birthday Page
          </h1>
          <p className="mt-1 text-sm text-[var(--wb-text-muted)]">
            Step {step} of 4 — Design a lasting celebration space.
          </p>
        </div>

        {step < 4 && (
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--wb-border)] bg-[var(--wb-surface)] px-4 py-2 text-xs font-semibold hover:border-[#D6B779] cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5 text-[#B88F48]" />
            Preview Page
          </button>
        )}
      </div>

      {/* Step Indicator */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { num: 1, label: "Details" },
          { num: 2, label: "Theme" },
          { num: 3, label: "Personalize" },
          { num: 4, label: "Publish" },
        ].map((item) => (
          <div
            key={item.num}
            className={`rounded-2xl border px-3 py-2.5 text-center text-xs font-semibold transition-colors ${
              step === item.num
                ? "border-[#D6B779] bg-[#F4C9D8]/50 text-[#29252B]"
                : step > item.num
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-[var(--wb-border)] bg-[var(--wb-surface)] text-[var(--wb-text-muted)]"
            }`}
          >
            {item.num}. {item.label}
          </div>
        ))}
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {/* STEP 1: INFO */}
      {step === 1 && (
        <div className="rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-6 sm:p-8 space-y-5">
          <h2 className="font-serif-display text-2xl font-semibold">
            Birthday Person&apos;s Information
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                placeholder="Sarah Jenkins"
                className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
                  Birthday Date *
                </label>
                <input
                  type="date"
                  required
                  value={birthdayDate}
                  onChange={(e) => setBirthdayDate(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3 py-2.5 text-sm outline-none focus:border-[#D6B779]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
                  Age (Optional)
                </label>
                <input
                  type="number"
                  min={0}
                  max={150}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="28"
                  className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3 py-2.5 text-sm outline-none focus:border-[#D6B779]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
              Short Personal Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A brief bio or warm note about who they are..."
              className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--wb-border)] bg-[var(--wb-bg)] p-5 text-center cursor-pointer hover:border-[#D6B779]">
              {profilePreview ? (
                <img
                  src={profilePreview}
                  alt="Profile preview"
                  className="h-20 w-20 rounded-full object-cover shadow-xs"
                />
              ) : (
                <ImagePlus className="h-6 w-6 text-[#B88F48]" />
              )}
              <span className="mt-2 text-xs font-semibold">
                {profilePreview ? "Change Profile Photo" : "Upload Profile Photo"}
              </span>
              <span className="mt-0.5 text-[11px] text-[var(--wb-text-muted)]">
                JPEG, PNG, WebP (max 8MB)
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleFilePick(e, "profile")}
                className="hidden"
              />
            </label>

            <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--wb-border)] bg-[var(--wb-bg)] p-5 text-center cursor-pointer hover:border-[#D6B779]">
              {coverPreview ? (
                <img
                  src={coverPreview}
                  alt="Cover preview"
                  className="h-20 w-full rounded-xl object-cover shadow-xs"
                />
              ) : (
                <ImagePlus className="h-6 w-6 text-[#B88F48]" />
              )}
              <span className="mt-2 text-xs font-semibold">
                {coverPreview ? "Change Cover Photo" : "Upload Birthday Cover Photo"}
              </span>
              <span className="mt-0.5 text-[11px] text-[var(--wb-text-muted)]">
                Wide landscape banner works best
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleFilePick(e, "cover")}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-2 rounded-full bg-[#29252B] px-7 py-3 text-sm font-semibold text-[#FFF9F2] cursor-pointer"
            >
              Choose a Theme
              <ArrowRight className="h-4 w-4 text-[#D6B779]" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: THEME */}
      {step === 2 && (
        <div className="rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-serif-display text-2xl font-semibold">
              Choose a Birthday Theme
            </h2>
            <p className="text-xs text-[var(--wb-text-muted)]">
              Select the visual atmosphere for {personName || "your celebration"}.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {THEME_LIST.map((item) => {
              const active = theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleThemeSelect(item.id)}
                  className={`rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                    active
                      ? "border-[#29252B] ring-2 ring-[#F4C9D8]"
                      : "border-[var(--wb-border)] hover:border-[#D6B779]"
                  }`}
                >
                  <div
                    className="relative h-24 rounded-xl p-3 flex flex-col justify-between border border-black/5"
                    style={{ background: item.heroBg, color: item.textPrimary }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex gap-1">
                        {item.previewSwatches.map((hex) => (
                          <span
                            key={hex}
                            className="h-3.5 w-3.5 rounded-full border border-black/15"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      {active && (
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#29252B] text-white">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                    <span className="font-serif-display text-lg font-semibold">
                      {item.name}
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs font-semibold">{item.subtitle}</p>
                  <p className="mt-0.5 text-[11px] text-[var(--wb-text-muted)]">
                    {item.description}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--wb-border)] px-5 py-2.5 text-xs font-semibold cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-2 rounded-full bg-[#29252B] px-7 py-3 text-sm font-semibold text-[#FFF9F2] cursor-pointer"
            >
              Personalize Page
              <ArrowRight className="h-4 w-4 text-[#D6B779]" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: PERSONALIZE */}
      {step === 3 && (
        <div className="rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-6 sm:p-8 space-y-6">
          <h2 className="font-serif-display text-2xl font-semibold">
            Personalize &amp; Privacy Settings
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
                Birthday Headline
              </label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder={`Today Is All About You, ${personName || "Friend"}!`}
                className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
                Personal Greeting Message
              </label>
              <textarea
                rows={3}
                value={personalMessage}
                onChange={(e) => setPersonalMessage(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
                  Theme Accent Palette
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedTheme.paletteChoices.map((choice) => (
                    <button
                      key={choice.hex}
                      type="button"
                      onClick={() => setAccentColor(choice.hex)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                        accentColor === choice.hex
                          ? "border-[#29252B] bg-[#F4C9D8]/40"
                          : "border-[var(--wb-border)]"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full"
                        style={{ backgroundColor: choice.hex }}
                      />
                      {choice.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
                  Custom URL Slug (Optional)
                </label>
                <input
                  type="text"
                  value={customSlug}
                  onChange={(e) => setCustomSlug(e.target.value)}
                  placeholder="e.g. sarah-2026 (auto-generated if empty)"
                  className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  label: "Show live birthday countdown",
                  checked: countdownEnabled,
                  onChange: setCountdownEnabled,
                },
                {
                  label: "Allow anonymous wishes",
                  checked: anonymousWishesEnabled,
                  onChange: setAnonymousWishesEnabled,
                },
                {
                  label: "Allow visitor photo uploads",
                  checked: photoUploadsEnabled,
                  onChange: setPhotoUploadsEnabled,
                },
                {
                  label: "Require owner approval before publishing",
                  checked: requireApproval,
                  onChange: setRequireApproval,
                },
                {
                  label: "Show public photo memories gallery",
                  checked: publicGallery,
                  onChange: setPublicGallery,
                },
              ].map((toggle) => (
                <label
                  key={toggle.label}
                  className="flex items-center justify-between rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-4 py-3 text-xs font-medium cursor-pointer"
                >
                  <span>{toggle.label}</span>
                  <input
                    type="checkbox"
                    checked={toggle.checked}
                    onChange={(e) => toggle.onChange(e.target.checked)}
                    className="h-4 w-4 accent-[#D6B779]"
                  />
                </label>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
                  Page Visibility
                </label>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value as PageVisibility)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
                >
                  <option value="public">Public (Indexable &amp; shareable)</option>
                  <option value="unlisted">Unlisted (Only people with link)</option>
                  <option value="private">Private (Owner only)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
                  Optional Celebration Audio
                </label>
                <select
                  value={backgroundMusic}
                  onChange={(e) =>
                    setBackgroundMusic(e.target.value as BackgroundMusicOption)
                  }
                  className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
                >
                  <option value="none">No Background Music</option>
                  <option value="gentle-chime">Gentle Chime (Manual Play)</option>
                  <option value="music-box">Birthday Music Box (Manual Play)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--wb-border)] px-5 py-2.5 text-xs font-semibold cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="button"
              disabled={publishing}
              onClick={handlePublish}
              className="inline-flex items-center gap-2 rounded-full bg-[#29252B] px-7 py-3 text-sm font-semibold text-[#FFF9F2] disabled:opacity-60 cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-[#D6B779]" />
              {publishing ? "Publishing Page..." : "Publish Birthday Page"}
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: PUBLISH SUCCESS */}
      {step === 4 && createdPage && (
        <div className="rounded-3xl border border-[#F4C9D8] bg-[var(--wb-surface)] p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h2 className="font-serif-display text-3xl font-semibold">
              Your Birthday Page Is Live!
            </h2>
            <p className="text-sm text-[var(--wb-text-muted)]">
              Share this unique link with friends and family to collect wishes for{" "}
              <strong>{createdPage.birthday_person_name}</strong>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg)] p-3">
            <code className="flex-1 truncate px-2 text-xs sm:text-sm">
              {pageUrl}
            </code>
            <button
              type="button"
              onClick={copyLink}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#29252B] px-5 py-2 text-xs font-semibold text-[#FFF9F2] cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
              {copied ? "Copied!" : "Copy Link"}
            </button>
          </div>

          <div className="grid gap-6 md:grid-cols-2 items-center">
            <QrCodeCard
              url={pageUrl}
              label={createdPage.birthday_person_name}
              filenameSlug={createdPage.slug}
            />

            <div className="space-y-3">
              <a
                href={getWhatsAppShareUrl(createdPage.birthday_person_name, pageUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white hover:opacity-95"
              >
                <MessageCircle className="h-4 w-4" />
                Share on WhatsApp
              </a>

              <Link
                href={`/birthday/${createdPage.slug}`}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#F4C9D8] px-6 py-3 text-sm font-semibold text-[#29252B]"
              >
                <ExternalLink className="h-4 w-4" />
                Open Birthday Page
              </Link>

              <Link
                href={`/dashboard/pages/${createdPage.id}`}
                className="flex w-full items-center justify-center rounded-full border border-[var(--wb-border)] px-6 py-3 text-sm font-semibold"
              >
                Manage Page &amp; Exports
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* LIVE PREVIEW MODAL */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative w-full max-w-2xl overflow-hidden rounded-3xl border shadow-2xl"
            style={{
              backgroundColor: selectedTheme.pageBg,
              borderColor: selectedTheme.cardBorder,
              color: selectedTheme.textPrimary,
            }}
          >
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="absolute right-4 top-4 z-10 rounded-full bg-black/60 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              Close Preview
            </button>
            <div
              className="p-8 text-center space-y-4"
              style={{ background: selectedTheme.heroBg }}
            >
              {coverPreview && (
                <img
                  src={coverPreview}
                  alt="Cover preview"
                  className="mx-auto h-36 w-full rounded-2xl object-cover"
                />
              )}
              {profilePreview && (
                <img
                  src={profilePreview}
                  alt="Profile preview"
                  className="mx-auto h-24 w-24 rounded-full border-4 object-cover"
                  style={{ borderColor: accentColor }}
                />
              )}
              <h3 className="font-serif-display text-3xl font-semibold">
                {headline ||
                  `Today Is All About You, ${personName || "Sarah"}!`}
              </h3>
              <p
                className="mx-auto max-w-md text-sm"
                style={{ color: selectedTheme.textSecondary }}
              >
                {personalMessage ||
                  "A little place filled with love, wishes, and memories from the people who make your life special."}
              </p>
              <span
                className="inline-block rounded-full px-5 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: selectedTheme.badgeBg,
                  color: selectedTheme.badgeText,
                }}
              >
                Theme: {selectedTheme.name}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
