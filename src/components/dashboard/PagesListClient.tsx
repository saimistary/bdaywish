"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Copy,
  ExternalLink,
  PlusCircle,
  Settings2,
  Trash2,
} from "lucide-react";
import { getThemeConfig } from "@/lib/themes";
import { formatFriendlyDate, getBirthdayPageUrl } from "@/lib/utils";
import type { BirthdayPage } from "@/types/wishbloom";

export function PagesListClient({ initialPages }: { initialPages: BirthdayPage[] }) {
  const router = useRouter();
  const [pages, setPages] = useState<BirthdayPage[]>(initialPages);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const origin = typeof window !== "undefined" ? window.location.origin : undefined;

  const handleCopy = async (page: BirthdayPage) => {
    await navigator.clipboard.writeText(getBirthdayPageUrl(page.slug, origin));
    setCopiedId(page.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleDelete = async (page: BirthdayPage) => {
    if (
      !window.confirm(
        `Delete "${page.birthday_person_name}" and all of its wishes and photos permanently?`
      )
    ) {
      return;
    }
    setDeletingId(page.id);
    try {
      const res = await fetch(`/api/pages/${page.id}`, { method: "DELETE" });
      if (res.ok) {
        setPages((prev) => prev.filter((p) => p.id !== page.id));
        router.refresh();
      }
    } finally {
      setDeletingId(null);
    }
  };

  if (pages.length === 0) {
    return (
      <div className="rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-12 text-center">
        <h2 className="font-serif-display text-2xl font-semibold">
          No Birthday Pages Yet
        </h2>
        <p className="mt-2 text-sm text-[var(--wb-text-muted)]">
          Create your first personalized birthday page to start gathering wishes and
          memories.
        </p>
        <Link
          href="/dashboard/create"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#29252B] px-6 py-3 text-sm font-semibold text-[#FFF9F2]"
        >
          <PlusCircle className="h-4 w-4 text-[#D6B779]" />
          Create Birthday Page
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {pages.map((page) => {
        const theme = getThemeConfig(page.theme);
        return (
          <article
            key={page.id}
            className="flex flex-col justify-between rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-6 space-y-5"
          >
            <div className="space-y-3">
              <div
                className="h-20 rounded-2xl p-4 flex items-end justify-between border border-black/5"
                style={{ background: theme.heroBg, color: theme.textPrimary }}
              >
                <span className="font-serif-display text-2xl font-semibold">
                  {page.birthday_person_name}
                </span>
                <span className="rounded-full bg-white/85 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#29252B]">
                  {page.visibility}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--wb-text-muted)]">
                <span>Date: {formatFriendlyDate(page.birthday_date)}</span>
                <span>Theme: {theme.name}</span>
              </div>
              <p className="text-xs text-[var(--wb-text-muted)] truncate">
                /birthday/{page.slug}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--wb-border)]">
              <Link
                href={`/dashboard/pages/${page.id}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#29252B] px-4 py-2 text-xs font-semibold text-[#FFF9F2]"
              >
                <Settings2 className="h-3.5 w-3.5 text-[#D6B779]" />
                Manage
              </Link>
              <Link
                href={`/birthday/${page.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--wb-border)] px-4 py-2 text-xs font-semibold hover:border-[#D6B779]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open
              </Link>
              <button
                type="button"
                onClick={() => handleCopy(page)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--wb-border)] px-4 py-2 text-xs font-semibold hover:border-[#D6B779] cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                {copiedId === page.id ? "Copied" : "Copy Link"}
              </button>
              <button
                type="button"
                disabled={deletingId === page.id}
                onClick={() => handleDelete(page)}
                aria-label={`Delete ${page.birthday_person_name}`}
                className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-full border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
