"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Sparkles, X } from "lucide-react";
import { WishBloomLogo } from "@/components/brand/WishBloomLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { cn } from "@/lib/utils";

interface SiteHeaderProps {
  isAuthenticated?: boolean;
}

export function SiteHeader({ isAuthenticated = false }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/how-it-works", label: "How It Works" },
    { href: "/features", label: "Features" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--wb-border)] wb-glass">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <WishBloomLogo size="md" />

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "transition-colors hover:text-[var(--wb-text)]",
                pathname === item.href
                  ? "text-[var(--wb-text)] font-semibold"
                  : "text-[var(--wb-text-muted)]"
              )}
            >
              {item.label}
            </Link>
          ))}

          <Link
            href={isAuthenticated ? "/dashboard/create" : "/signup?next=/dashboard/create"}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F4C9D8] px-4 py-2 text-sm font-semibold text-[#29252B] shadow-xs hover:bg-[#eebad0] transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#9C7835]" />
            Create a Birthday Page
          </Link>

          <Link
            href={isAuthenticated ? "/dashboard" : "/login"}
            className="rounded-full border border-[var(--wb-border)] bg-[var(--wb-surface)] px-4 py-2 text-sm font-medium text-[var(--wb-text)] hover:border-[#D6B779] transition-colors"
          >
            {isAuthenticated ? "Dashboard" : "Login"}
          </Link>

          <ThemeToggle />
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--wb-border)] bg-[var(--wb-surface)] text-[var(--wb-text)]"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-[var(--wb-border)] bg-[var(--wb-surface)] px-4 py-4 space-y-3">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--wb-text)] hover:bg-[var(--wb-surface-alt)]"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={isAuthenticated ? "/dashboard/create" : "/signup?next=/dashboard/create"}
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-2 rounded-full bg-[#F4C9D8] px-4 py-2.5 text-sm font-semibold text-[#29252B]"
          >
            <Sparkles className="h-4 w-4 text-[#9C7835]" />
            Create a Birthday Page
          </Link>
          <Link
            href={isAuthenticated ? "/dashboard" : "/login"}
            onClick={() => setOpen(false)}
            className="block rounded-full border border-[var(--wb-border)] px-4 py-2.5 text-center text-sm font-medium text-[var(--wb-text)]"
          >
            {isAuthenticated ? "Go to Dashboard" : "Login / Sign Up"}
          </Link>
        </div>
      )}
    </header>
  );
}
