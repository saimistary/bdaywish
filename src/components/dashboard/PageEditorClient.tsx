"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  BookOpen,
  CheckCircle2,
  Copy,
  ExternalLink,
  ImagePlus,
  MessageCircle,
  Save,
  Trash2,
} from "lucide-react";
import { QrCodeCard } from "@/components/ui/QrCodeCard";
import { generateMemoryBookPdf } from "@/lib/export/memory-book-pdf";
import { THEME_LIST, getThemeConfig } from "@/lib/themes";
import { getBirthdayPageUrl, getWhatsAppShareUrl } from "@/lib/utils";
import type {
  BackgroundMusicOption,
  BirthdayPage,
  BirthdayThemeId,
  PageVisibility,
} from "@/types/wishbloom";

export function PageEditorClient({ initialPage }: { initialPage: BirthdayPage }) {
  const router = useRouter();
  const [page, setPage] = useState<BirthdayPage>(initialPage);

  const [personName, setPersonName] = useState(initialPage.birthday_person_name);
  const [birthdayDate, setBirthdayDate] = useState(initialPage.birthday_date);
  const [age, setAge] = useState(
    initialPage.age !== null ? String(initialPage.age) : ""
  );
  const [description, setDescription] = useState(initialPage.description);
  const [theme, setTheme] = useState<BirthdayThemeId>(initialPage.theme);
  const [visibility, setVisibility] = useState<PageVisibility>(
    initialPage.visibility
  );
  const [headline, setHeadline] = useState(initialPage.page_settings.headline);
  const [personalMessage, setPersonalMessage] = useState(
    initialPage.page_settings.personalMessage
  );
  const [accentColor, setAccentColor] = useState(
    initialPage.page_settings.accentColor
  );
  const [countdownEnabled, setCountdownEnabled] = useState(
    initialPage.page_settings.countdownEnabled
  );
  const [anonymousWishesEnabled, setAnonymousWishesEnabled] = useState(
    initialPage.page_settings.anonymousWishesEnabled
  );
  const [photoUploadsEnabled, setPhotoUploadsEnabled] = useState(
    initialPage.page_settings.photoUploadsEnabled
  );
  const [requireApproval, setRequireApproval] = useState(
    initialPage.page_settings.requireApproval
  );
  const [publicGallery, setPublicGallery] = useState(
    initialPage.page_settings.publicGallery
  );
  const [submissionsEnabled, setSubmissionsEnabled] = useState(
    initialPage.page_settings.submissionsEnabled
  );
  const [backgroundMusic, setBackgroundMusic] = useState<BackgroundMusicOption>(
    initialPage.page_settings.backgroundMusic
  );

  const [saving, setSaving] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [uploadingKind, setUploadingKind] = useState<"profile" | "cover" | null>(
    null
  );
  const [mediaVersion, setMediaVersion] = useState(0);
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const origin =
    typeof window !== "undefined" ? window.location.origin : undefined;
  const publicUrl = getBirthdayPageUrl(page.slug, origin);
  const themeCfg = getThemeConfig(theme);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const parsedAge = age.trim() === "" ? null : Number(age);
      const res = await fetch(`/api/pages/${page.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          birthday_person_name: personName.trim(),
          birthday_date: birthdayDate,
          age: Number.isFinite(parsedAge) ? parsedAge : null,
          description: description.trim(),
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
            submissionsEnabled,
            backgroundMusic,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not save changes.");
        return;
      }
      setPage(data.page);
      setStatusMsg("Birthday page settings saved.");
      router.refresh();
    } catch {
      setErrorMsg("Network error while saving changes.");
    } finally {
      setSaving(false);
    }
  };

  const handleMediaUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: "profile" | "cover"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    setStatusMsg("");
    setUploadingKind(kind);

    try {
      const fd = new FormData();
      fd.append("kind", kind);
      fd.append("file", file);
      const res = await fetch(`/api/pages/${page.id}/media`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Image upload failed.");
        return;
      }
      setPage(data.page);
      setMediaVersion((v) => v + 1);
      setStatusMsg(
        kind === "profile"
          ? "Profile photo updated."
          : "Cover photograph updated."
      );
    } catch {
      setErrorMsg("Upload failed due to a network error.");
    } finally {
      setUploadingKind(null);
      e.target.value = "";
    }
  };

  const handleDownloadMemoryBook = async () => {
    setExportingPdf(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/pages/${page.id}/export/memory-book`);
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to load memory book data.");
        return;
      }
      await generateMemoryBookPdf({
        page: data.page,
        wishes: data.wishes,
        photos: data.photos,
      });
    } catch {
      setErrorMsg("Failed to generate Memory Book PDF.");
    } finally {
      setExportingPdf(false);
    }
  };

  const handleDelete = async () => {
    if (
      !window.confirm(
        `Permanently delete "${page.birthday_person_name}" and all wishes & photos? This cannot be undone.`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/pages/${page.id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/dashboard/pages");
      router.refresh();
    } else {
      setErrorMsg("Could not delete birthday page.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/dashboard/pages"
            className="text-xs font-semibold text-[#B88F48] hover:underline"
          >
            ← Back to Birthday Pages
          </Link>
          <h1 className="mt-1 font-serif-display text-3xl font-semibold sm:text-4xl">
            Manage: {page.birthday_person_name}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/birthday/${page.slug}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F4C9D8] px-5 py-2.5 text-xs font-semibold text-[#29252B]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Preview Public Page
          </Link>
        </div>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      {/* SHARING & EXPORTS BAR */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-6 space-y-5">
          <h2 className="font-serif-display text-2xl font-semibold">
            Share &amp; Keepsake Downloads
          </h2>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg)] p-2.5">
            <code className="flex-1 truncate px-2 text-xs">{publicUrl}</code>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(publicUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#29252B] px-4 py-2 text-xs font-semibold text-[#FFF9F2] cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
              {copied ? "Copied!" : "Copy Link"}
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <a
              href={getWhatsAppShareUrl(page.birthday_person_name, publicUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-white"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Share
            </a>

            <button
              type="button"
              disabled={exportingPdf}
              onClick={handleDownloadMemoryBook}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--wb-border)] px-4 py-2.5 text-xs font-semibold hover:border-[#D6B779] cursor-pointer"
            >
              <BookOpen className="h-4 w-4 text-[#B88F48]" />
              {exportingPdf ? "Creating PDF..." : "Memory Book PDF"}
            </button>

            <a
              href={`/api/pages/${page.id}/export/zip`}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--wb-border)] px-4 py-2.5 text-xs font-semibold hover:border-[#D6B779]"
            >
              <Archive className="h-4 w-4 text-[#B88F48]" />
              Download Photo ZIP
            </a>
          </div>

          {/* Media Uploaders */}
          <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-[var(--wb-border)]">
            <label className="flex items-center gap-3 rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg)] p-3 cursor-pointer hover:border-[#D6B779]">
              {page.profile_image ? (
                <img
                  src={`/api/pages/${page.id}/media-file?kind=profile&v=${mediaVersion}`}
                  alt="Profile"
                  className="h-12 w-12 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F4C9D8]/50">
                  <ImagePlus className="h-5 w-5" />
                </div>
              )}
              <div className="text-xs">
                <p className="font-semibold">
                  {uploadingKind === "profile" ? "Uploading..." : "Change Profile Photo"}
                </p>
                <p className="text-[11px] text-[var(--wb-text-muted)]">
                  JPEG, PNG, WebP
                </p>
              </div>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleMediaUpload(e, "profile")}
                className="hidden"
              />
            </label>

            <label className="flex items-center gap-3 rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg)] p-3 cursor-pointer hover:border-[#D6B779]">
              {page.cover_image ? (
                <img
                  src={`/api/pages/${page.id}/media-file?kind=cover&v=${mediaVersion}`}
                  alt="Cover"
                  className="h-12 w-16 rounded-xl object-cover"
                />
              ) : (
                <div className="flex h-12 w-16 items-center justify-center rounded-xl bg-[#DCD5F2]/50">
                  <ImagePlus className="h-5 w-5" />
                </div>
              )}
              <div className="text-xs">
                <p className="font-semibold">
                  {uploadingKind === "cover" ? "Uploading..." : "Change Cover Photo"}
                </p>
                <p className="text-[11px] text-[var(--wb-text-muted)]">
                  Wide landscape photo
                </p>
              </div>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleMediaUpload(e, "cover")}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="lg:col-span-4">
          <QrCodeCard
            url={publicUrl}
            label={page.birthday_person_name}
            filenameSlug={page.slug}
          />
        </div>
      </div>

      {/* SETTINGS FORM */}
      <form
        onSubmit={handleSave}
        className="rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-6 sm:p-8 space-y-6"
      >
        <h2 className="font-serif-display text-2xl font-semibold">
          Page Details, Theme &amp; Moderation Settings
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
              Birthday Person Name
            </label>
            <input
              type="text"
              required
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
              Birthday Date
            </label>
            <input
              type="date"
              required
              value={birthdayDate}
              onChange={(e) => setBirthdayDate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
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
              className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
              Headline
            </label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
              Visibility
            </label>
            <select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value as PageVisibility)}
              className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
            >
              <option value="public">Public</option>
              <option value="unlisted">Unlisted (Direct link only)</option>
              <option value="private">Private (Owner only)</option>
            </select>
          </div>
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

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
            Short Bio / Description
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
              Theme
            </label>
            <select
              value={theme}
              onChange={(e) => {
                const next = e.target.value as BirthdayThemeId;
                setTheme(next);
                setAccentColor(getThemeConfig(next).accentDefault);
              }}
              className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
            >
              {THEME_LIST.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
              Accent Palette
            </label>
            <select
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
            >
              {themeCfg.paletteChoices.map((c) => (
                <option key={c.hex} value={c.hex}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
              Background Audio
            </label>
            <select
              value={backgroundMusic}
              onChange={(e) =>
                setBackgroundMusic(e.target.value as BackgroundMusicOption)
              }
              className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
            >
              <option value="none">None</option>
              <option value="gentle-chime">Gentle Chime</option>
              <option value="music-box">Birthday Music Box</option>
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              label: "Accept new wish submissions",
              checked: submissionsEnabled,
              set: setSubmissionsEnabled,
            },
            {
              label: "Require approval before publishing",
              checked: requireApproval,
              set: setRequireApproval,
            },
            {
              label: "Allow visitor photo uploads",
              checked: photoUploadsEnabled,
              set: setPhotoUploadsEnabled,
            },
            {
              label: "Allow anonymous wishes",
              checked: anonymousWishesEnabled,
              set: setAnonymousWishesEnabled,
            },
            {
              label: "Show countdown timer",
              checked: countdownEnabled,
              set: setCountdownEnabled,
            },
            {
              label: "Show public photo gallery",
              checked: publicGallery,
              set: setPublicGallery,
            },
          ].map((item) => (
            <label
              key={item.label}
              className="flex items-center justify-between rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-4 py-3 text-xs font-medium cursor-pointer"
            >
              <span>{item.label}</span>
              <input
                type="checkbox"
                checked={item.checked}
                onChange={(e) => item.set(e.target.checked)}
                className="h-4 w-4 accent-[#D6B779]"
              />
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[var(--wb-border)]">
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-2 rounded-full border border-red-200 px-5 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete Birthday Page
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#29252B] px-7 py-3 text-sm font-semibold text-[#FFF9F2] disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-4 w-4 text-[#D6B779]" />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
