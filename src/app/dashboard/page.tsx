import Link from "next/link";
import {
  Camera,
  CheckCircle2,
  Clock,
  Eye,
  FolderHeart,
  MessageSquareHeart,
  PlusCircle,
} from "lucide-react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { getOwnerDashboardOverview } from "@/lib/data/repository";
import { formatRelativeTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardOverviewPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const overview = await getOwnerDashboardOverview(user.id);
  const { stats, pages, recentWishes, dailyActivity } = overview;

  const statCards = [
    { label: "Birthday Pages", value: stats.totalPages, icon: FolderHeart },
    { label: "Total Wishes", value: stats.totalWishes, icon: MessageSquareHeart },
    { label: "Uploaded Photos", value: stats.totalPhotos, icon: Camera },
    { label: "Pending Review", value: stats.pendingSubmissions, icon: Clock },
    { label: "Approved Wishes", value: stats.approvedWishes, icon: CheckCircle2 },
    { label: "Page Visits", value: stats.pageViews, icon: Eye },
  ];

  const maxBar = Math.max(
    1,
    ...dailyActivity.map((d) => Math.max(d.wishes, d.views))
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif-display text-3xl font-semibold sm:text-4xl">
            Welcome, {user.displayName}
          </h1>
          <p className="mt-1 text-sm text-[var(--wb-text-muted)]">
            Manage your birthday celebrations, moderate submissions, and download keepsakes.
          </p>
        </div>

        <Link
          href="/dashboard/create"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#29252B] px-6 py-3 text-sm font-semibold text-[#FFF9F2] hover:bg-[#3f3942] transition-colors"
        >
          <PlusCircle className="h-4 w-4 text-[#D6B779]" />
          Create Birthday Page
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="flex items-center justify-between rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-5"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
                {card.label}
              </p>
              <p className="mt-1 font-serif-display text-3xl font-semibold">
                {card.value}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F4C9D8]/50 text-[#29252B]">
              <card.icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* 7-Day Activity Chart */}
        <section className="lg:col-span-5 rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-2xl font-semibold">
              7-Day Activity
            </h2>
            <div className="flex items-center gap-3 text-[11px] text-[var(--wb-text-muted)]">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F4C9D8]" /> Wishes
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#D6B779]" /> Views
              </span>
            </div>
          </div>

          <div className="mt-6 flex h-44 items-end justify-between gap-2">
            {dailyActivity.map((day) => (
              <div key={day.label} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex h-32 w-full items-end justify-center gap-1">
                  <div
                    className="w-3 rounded-t-md bg-[#F4C9D8]"
                    style={{ height: `${Math.max(6, (day.wishes / maxBar) * 100)}%` }}
                    title={`${day.wishes} wishes`}
                  />
                  <div
                    className="w-3 rounded-t-md bg-[#D6B779]"
                    style={{ height: `${Math.max(6, (day.views / maxBar) * 100)}%` }}
                    title={`${day.views} views`}
                  />
                </div>
                <span className="text-[11px] text-[var(--wb-text-muted)]">
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Wishes */}
        <section className="lg:col-span-7 rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-2xl font-semibold">
              Recent Wishes
            </h2>
            <Link
              href="/dashboard/wishes"
              className="text-xs font-semibold text-[#B88F48] hover:underline"
            >
              Manage all →
            </Link>
          </div>

          {recentWishes.length === 0 ? (
            <div className="py-10 text-center text-sm text-[var(--wb-text-muted)]">
              {pages.length === 0
                ? "Create your first birthday page to start receiving wishes."
                : "No wishes submitted yet. Share your page link to invite contributions!"}
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[var(--wb-border)]">
              {recentWishes.map((w) => (
                <li key={w.id} className="py-3.5 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">
                        {w.anonymous ? "Anonymous" : w.contributor_name}
                      </span>
                      <span className="text-xs text-[var(--wb-text-muted)]">
                        for {w.page_name}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-[var(--wb-text-muted)]">
                      {w.message}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize ${
                        w.moderation_status === "approved"
                          ? "bg-emerald-100 text-emerald-800"
                          : w.moderation_status === "rejected"
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {w.moderation_status}
                    </span>
                    <p className="mt-1 text-[10px] text-[var(--wb-text-muted)]">
                      {formatRelativeTime(w.created_at)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
