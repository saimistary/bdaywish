import Link from "next/link";
import { redirect } from "next/navigation";
import { PlusCircle } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { listOwnerPages } from "@/lib/data/repository";
import { PagesListClient } from "@/components/dashboard/PagesListClient";

export const dynamic = "force-dynamic";

export default async function DashboardPagesRoute() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const pages = await listOwnerPages(user.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif-display text-3xl font-semibold sm:text-4xl">
            Your Birthday Pages
          </h1>
          <p className="mt-1 text-sm text-[var(--wb-text-muted)]">
            Edit themes, manage privacy, share links, and export keepsakes.
          </p>
        </div>
        <Link
          href="/dashboard/create"
          className="inline-flex items-center gap-2 rounded-full bg-[#29252B] px-5 py-2.5 text-xs font-semibold text-[#FFF9F2]"
        >
          <PlusCircle className="h-4 w-4 text-[#D6B779]" />
          New Page
        </Link>
      </div>

      <PagesListClient initialPages={pages} />
    </div>
  );
}
