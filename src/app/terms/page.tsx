import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth/session";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "WishBloom Terms of Service for birthday page hosts and contributors.",
};

export default async function TermsPage() {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader isAuthenticated={Boolean(user)} />
      <main className="flex-1 py-16">
        <article className="mx-auto max-w-3xl px-4 sm:px-6 space-y-6">
          <header className="space-y-2 border-b border-[var(--wb-border)] pb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B88F48]">
              Legal &amp; Terms
            </p>
            <h1 className="font-serif-display text-4xl font-semibold">Terms of Service</h1>
            <p className="text-xs text-[var(--wb-text-muted)]">
              Last updated: December 2026
            </p>
          </header>

          <section className="space-y-3 text-sm leading-relaxed text-[var(--wb-text-muted)]">
            <h2 className="font-serif-display text-2xl font-semibold text-[var(--wb-text)]">
              1. Acceptable Use
            </h2>
            <p>
              WishBloom is built for celebrating personal milestones with respect and
              kindness. Users and contributors agree not to upload unlawful, abusive,
              harassing, infringing, or malicious content.
            </p>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-[var(--wb-text-muted)]">
            <h2 className="font-serif-display text-2xl font-semibold text-[var(--wb-text)]">
              2. Content Ownership &amp; Permission
            </h2>
            <p>
              You retain ownership of the messages and photographs you upload. By
              submitting content to a birthday page, you confirm that you have the
              necessary rights and permissions to share it with the page owner and
              approved viewers.
            </p>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-[var(--wb-text-muted)]">
            <h2 className="font-serif-display text-2xl font-semibold text-[var(--wb-text)]">
              3. Free Service &amp; Availability
            </h2>
            <p>
              WishBloom is provided free of charge for creating and sharing birthday
              pages. We recommend exporting a copy of your Memory Book PDF and photo ZIP
              for long-term personal archival.
            </p>
          </section>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
