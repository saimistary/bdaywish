"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Camera,
  FolderHeart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareHeart,
  PlusCircle,
  Settings,
  X,
} from "lucide-react";
import { WishBloomLogo } from "@/components/brand/WishBloomLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import type { AuthUser } from "@/types/wishbloom";
import { cn } from "@/lib/utils";

interface DashboardShellProps {
  user: AuthUser;
  supabaseConnected: boolean;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/create", label: "Create Page", icon: PlusCircle },
  { href: "/dashboard/pages", label: "Birthday Pages", icon: FolderHeart },
  { href: "/dashboard/wishes", label: "Wishes", icon: MessageSquareHeart },
  { href: "/dashboard/photos", label: "Photos", icon: Camera },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function DashboardShell({
  user,
  supabaseConnected,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNav, setMobileNav] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-[var(--wb-border)] lg:bg-[var(--wb-surface)]">
        <div className="flex h-16 items-center justify-between border-b border-[var(--wb-border)] px-5">
          <WishBloomLogo size="sm" />
          <ThemeToggle />
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#F4C9D8]/70 text-[#29252B] font-semibold"
                    : "text-[var(--wb-text-muted)] hover:bg-[var(--wb-bg)] hover:text-[var(--wb-text)]"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[var(--wb-border)] p-4 space-y-3">
          <div className="rounded-2xl bg-[var(--wb-bg)] p-3">
            <p className="truncate text-xs font-semibold">{user.displayName}</p>
            <p className="truncate text-[11px] text-[var(--wb-text-muted)]">
              {user.email}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-[var(--wb-border)] px-4 py-2 text-xs font-semibold hover:border-[#D6B779] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="flex h-14 items-center justify-between border-b border-[var(--wb-border)] bg-[var(--wb-surface)] px-4 lg:hidden">
        <WishBloomLogo size="sm" />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileNav((v) => !v)}
            aria-label="Toggle dashboard navigation"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--wb-border)]"
          >
            {mobileNav ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {mobileNav && (
        <div className="border-b border-[var(--wb-border)] bg-[var(--wb-surface)] p-4 space-y-1.5 lg:hidden">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileNav(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium hover:bg-[var(--wb-bg)]"
            >
              <item.icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          ))}
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-full border border-[var(--wb-border)] py-2 text-xs font-semibold"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 bg-[var(--wb-bg)]">
        {!supabaseConnected && (
          <div className="border-b border-[#D6B779]/40 bg-[#FFF4DF] px-4 py-2 text-center text-xs text-[#5E4822]">
            Running in <strong>Local Dev Adapter</strong> mode (Supabase credentials not
            configured in <code>.env.local</code>). Data is persisted locally in{" "}
            <code>.wishbloom-data/</code>.
          </div>
        )}
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</div>
      </main>
    </div>
  );
}
