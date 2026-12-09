import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth/session";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "WishBloom Privacy Policy: minimum data collection, private photo storage, and owner deletion rights.",
};

export default async function PrivacyPage() {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader isAuthenticated={Boolean(user)} />
      <main className="flex-1 py-16">
        <article className="mx-auto max-w-3xl px-4 sm:px-6 space-y-6">
          <header className="space-y-2 border-b border-[var(--wb-border)] pb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B88F48]">
              Legal &amp; Privacy
            </p>
            <h1 className="font-serif-display text-4xl font-semibold">Privacy Policy</h1>
            <p className="text-xs text-[var(--wb-text-muted)]">
              Last updated: December 2026
            </p>
          </header>

          <section className="space-y-3 text-sm leading-relaxed text-[var(--wb-text-muted)]">
            <h2 className="font-serif-display text-2xl font-semibold text-[var(--wb-text)]">
              1. Minimum Necessary Information
            </h2>
            <p>
              WishBloom collects only the information needed to operate birthday pages
              and preserve memories. For page owners, we collect your email address and
              display name for authentication and account management. Your email address
              is never published on public birthday pages.
            </p>
            <p>
              Visitors submitting wishes do not register or create accounts. We store the
              name (or &ldquo;Anonymous&rdquo; when enabled), optional relationship label, message,
              and any photographs they explicitly upload.
            </p>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-[var(--wb-text-muted)]">
            <h2 className="font-serif-display text-2xl font-semibold text-[var(--wb-text)]">
              2. How Uploaded Photographs Are Used &amp; Protected
            </h2>
            <p>
              Uploaded photographs are stored in private storage and validated for safe
              image formats (JPEG, PNG, WebP). When page moderation is enabled, pending
              and rejected photographs remain inaccessible to the public and are served
              only to the authenticated page owner.
            </p>
            <p>
              Contributors must confirm they have permission to upload any photographs
              and messages they submit.
            </p>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-[var(--wb-text-muted)]">
            <h2 className="font-serif-display text-2xl font-semibold text-[var(--wb-text)]">
              3. Control, Moderation &amp; Deletion
            </h2>
            <p>
              Birthday page owners can approve, reject, or permanently delete any wish or
              photograph from their Owner Dashboard, change page visibility to Private,
              delete entire birthday pages, or delete their account and associated data at
              any time from Account Settings.
            </p>
          </section>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
