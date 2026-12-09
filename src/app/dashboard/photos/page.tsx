"use client";

import { useCallback, useEffect, useState } from "react";
import { Archive, Check, Download, Trash2, X } from "lucide-react";
import type { BirthdayPage, BirthdayPhoto, ModerationStatus } from "@/types/wishbloom";

type OwnerPhoto = BirthdayPhoto & { page_name: string; page_slug: string };

export default function DashboardPhotosPage() {
  const [photos, setPhotos] = useState<OwnerPhoto[]>([]);
  const [pages, setPages] = useState<BirthdayPage[]>([]);
  const [pageFilter, setPageFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<ModerationStatus | "all">("all");
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (pageFilter) params.set("pageId", pageFilter);
      if (statusFilter !== "all") params.set("status", statusFilter);

      const [phRes, pRes] = await Promise.all([
        fetch(`/api/photos?${params.toString()}`),
        fetch("/api/pages"),
      ]);
      if (phRes.ok) {
        const phData = await phRes.json();
        setPhotos(phData.photos ?? []);
      }
      if (pRes.ok) {
        const pData = await pRes.json();
        setPages(pData.pages ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [pageFilter, statusFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleModerate = async (id: string, status: ModerationStatus) => {
    const res = await fetch(`/api/photos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ moderation_status: status }),
    });
    if (res.ok) {
      setPhotos((prev) =>
        prev.map((ph) => (ph.id === id ? { ...ph, moderation_status: status } : ph))
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this photograph permanently?")) return;
    const res = await fetch(`/api/photos/${id}`, { method: "DELETE" });
    if (res.ok) {
      setPhotos((prev) => prev.filter((ph) => ph.id !== id));
    }
  };

  const activeZipPageId = pageFilter || pages[0]?.id || "";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif-display text-3xl font-semibold sm:text-4xl">
            Manage Photographs
          </h1>
          <p className="mt-1 text-sm text-[var(--wb-text-muted)]">
            Review uploaded memories before they appear in public galleries.
          </p>
        </div>

        {activeZipPageId && (
          <a
            href={`/api/pages/${activeZipPageId}/export/zip`}
            className="inline-flex items-center gap-2 rounded-full bg-[#29252B] px-5 py-2.5 text-xs font-semibold text-[#FFF9F2]"
          >
            <Archive className="h-4 w-4 text-[#D6B779]" />
            Download Approved ZIP
          </a>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-4">
        <select
          value={pageFilter}
          onChange={(e) => setPageFilter(e.target.value)}
          aria-label="Filter photos by birthday page"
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
          aria-label="Filter photos by moderation status"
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
          Loading photographs...
        </div>
      ) : photos.length === 0 ? (
        <div className="rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-10 text-center text-sm text-[var(--wb-text-muted)]">
          No photographs found for this filter.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((ph) => {
            const imgSrc = ph.storage_path.startsWith("/demo/")
              ? ph.storage_path
              : `/api/photos/${ph.id}`;
            return (
              <div
                key={ph.id}
                className="overflow-hidden rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] flex flex-col"
              >
                <div className="relative h-56 w-full bg-[var(--wb-bg)]">
                  <img
                    src={imgSrc}
                    alt={`Uploaded by ${ph.contributor_name}`}
                    className="h-full w-full object-cover"
                  />
                  <span
                    className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize ${
                      ph.moderation_status === "approved"
                        ? "bg-emerald-100 text-emerald-800"
                        : ph.moderation_status === "rejected"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {ph.moderation_status}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="text-xs">
                    <p className="font-semibold">
                      Shared by {ph.contributor_name || "Guest"}
                    </p>
                    <p className="text-[11px] text-[var(--wb-text-muted)]">
                      {ph.page_name}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--wb-border)]">
                    {ph.moderation_status !== "approved" && (
                      <button
                        type="button"
                        onClick={() => handleModerate(ph.id, "approved")}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white cursor-pointer"
                      >
                        <Check className="h-3 w-3" />
                        Approve
                      </button>
                    )}
                    {ph.moderation_status !== "rejected" && (
                      <button
                        type="button"
                        onClick={() => handleModerate(ph.id, "rejected")}
                        className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-800 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                        Reject
                      </button>
                    )}
                    {ph.moderation_status === "approved" && (
                      <a
                        href={imgSrc}
                        download={`wishbloom-${ph.id}.jpg`}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--wb-border)] px-3 py-1 text-[11px] font-semibold"
                      >
                        <Download className="h-3 w-3" />
                        Save
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(ph.id)}
                      aria-label="Delete photograph"
                      className="ml-auto inline-flex h-7 w-7 items-center justify-center rounded-full border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
