"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Search, Trash2, X } from "lucide-react";
import { formatFriendlyDate } from "@/lib/utils";
import type { BirthdayPage, BirthdayWish, ModerationStatus } from "@/types/wishbloom";

type OwnerWish = BirthdayWish & { page_name: string; page_slug: string };

export default function DashboardWishesPage() {
  const [wishes, setWishes] = useState<OwnerWish[]>([]);
  const [pages, setPages] = useState<BirthdayPage[]>([]);
  const [statusFilter, setStatusFilter] = useState<ModerationStatus | "all">("all");
  const [pageFilter, setPageFilter] = useState<string>("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (pageFilter) params.set("pageId", pageFilter);
      if (search.trim()) params.set("search", search.trim());

      const [wRes, pRes] = await Promise.all([
        fetch(`/api/wishes?${params.toString()}`),
        fetch("/api/pages"),
      ]);
      if (wRes.ok) {
        const wData = await wRes.json();
        setWishes(wData.wishes ?? []);
      }
      if (pRes.ok) {
        const pData = await pRes.json();
        setPages(pData.pages ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, pageFilter, search]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleModerate = async (id: string, status: ModerationStatus) => {
    const res = await fetch(`/api/wishes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ moderation_status: status }),
    });
    if (res.ok) {
      setWishes((prev) =>
        prev.map((w) => (w.id === id ? { ...w, moderation_status: status } : w))
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this wish permanently?")) return;
    const res = await fetch(`/api/wishes/${id}`, { method: "DELETE" });
    if (res.ok) {
      setWishes((prev) => prev.filter((w) => w.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-display text-3xl font-semibold sm:text-4xl">
          Manage Birthday Wishes
        </h1>
        <p className="mt-1 text-sm text-[var(--wb-text-muted)]">
          Approve heartfelt messages before they appear publicly, or remove unwanted submissions.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--wb-text-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search contributor, relationship, or message..."
            className="w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] py-2 pl-9 pr-3 text-xs outline-none focus:border-[#D6B779]"
          />
        </div>

        <select
          value={pageFilter}
          onChange={(e) => setPageFilter(e.target.value)}
          aria-label="Filter by birthday page"
          className="rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3 py-2 text-xs outline-none"
        >
          <option value="">All Birthday Pages</option>
          {pages.map((p) => (
            <option key={p.id} value={p.id}>
              {p.birthday_person_name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as ModerationStatus | "all")
          }
          aria-label="Filter by status"
          className="rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3 py-2 text-xs outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div className="rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-10 text-center text-sm text-[var(--wb-text-muted)]">
          Loading wishes...
        </div>
      ) : wishes.length === 0 ? (
        <div className="rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-10 text-center text-sm text-[var(--wb-text-muted)]">
          No wishes match your current filters.
        </div>
      ) : (
        <div className="space-y-4">
          {wishes.map((w) => (
            <article
              key={w.id}
              className="rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-5 sm:p-6 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-serif-display text-xl font-semibold">
                      {w.anonymous ? "Anonymous" : w.contributor_name}
                    </h2>
                    {w.relationship && (
                      <span className="rounded-full bg-[#F4C9D8]/50 px-2.5 py-0.5 text-[11px] font-medium text-[#29252B]">
                        {w.relationship}
                      </span>
                    )}
                    <span className="text-xs text-[var(--wb-text-muted)]">
                      on <strong>{w.page_name}</strong> · {formatFriendlyDate(w.created_at)}
                    </span>
                  </div>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold capitalize ${
                    w.moderation_status === "approved"
                      ? "bg-emerald-100 text-emerald-800"
                      : w.moderation_status === "rejected"
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {w.moderation_status}
                </span>
              </div>

              <p className="whitespace-pre-line text-sm leading-relaxed">
                {w.message}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--wb-border)]">
                {w.moderation_status !== "approved" && (
                  <button
                    type="button"
                    onClick={() => handleModerate(w.id, "approved")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </button>
                )}
                {w.moderation_status !== "rejected" && (
                  <button
                    type="button"
                    onClick={() => handleModerate(w.id, "rejected")}
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-4 py-1.5 text-xs font-semibold text-amber-800 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(w.id)}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-red-200 px-4 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
