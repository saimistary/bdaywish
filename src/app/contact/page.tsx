"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Mail, Send, ShieldAlert } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

function ContactFormInner() {
  const searchParams = useSearchParams();
  const initialTopic = searchParams.get("topic") === "report-issue" ? "report-issue" : "general";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<"general" | "support" | "privacy" | "report-issue">(initialTopic);
  const [pageUrl, setPageUrl] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, pageUrl: pageUrl || undefined, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send your message.");
        return;
      }
      setSuccess(data.message || "Your message has been received.");
      setName("");
      setEmail("");
      setPageUrl("");
      setMessage("");
    } catch {
      setError("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6">
      <div className="text-center space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B88F48]">
          Contact &amp; Trust
        </p>
        <h1 className="font-serif-display text-4xl font-semibold sm:text-5xl">
          How Can We Help?
        </h1>
        <p className="text-sm text-[var(--wb-text-muted)] sm:text-base">
          Reach out for support, privacy questions, or to report an issue on a birthday page.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-10 rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-6 sm:p-8 space-y-5 shadow-xs"
      >
        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
              Your Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Clara Oswald"
              className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
            Topic
          </label>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value as typeof topic)}
            className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
          >
            <option value="general">General Question</option>
            <option value="support">Account or Page Support</option>
            <option value="privacy">Privacy / Content Removal Request</option>
            <option value="report-issue">Report an Issue or Abuse</option>
          </select>
        </div>

        {topic === "report-issue" && (
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
              Birthday Page URL (Optional)
            </label>
            <input
              type="text"
              value={pageUrl}
              onChange={(e) => setPageUrl(e.target.value)}
              placeholder="https://.../birthday/example-slug"
              className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
            Message
          </label>
          <textarea
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell us how we can help..."
            className="mt-1.5 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#29252B] px-6 py-3 text-sm font-semibold text-[#FFF9F2] hover:bg-[#3f3942] disabled:opacity-60 cursor-pointer"
        >
          <Send className="h-4 w-4 text-[#D6B779]" />
          {submitting ? "Sending..." : "Send Message"}
        </button>
      </form>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 text-xs text-[var(--wb-text-muted)]">
        <div className="flex items-start gap-3 rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-4">
          <Mail className="h-4 w-4 shrink-0 text-[#B88F48] mt-0.5" />
          <div>
            <p className="font-semibold text-[var(--wb-text)]">Privacy Inquiries</p>
            <p className="mt-1">
              Review our{" "}
              <Link href="/privacy" className="underline">
                Privacy Policy
              </Link>{" "}
              for details on data handling and removal.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-4">
          <ShieldAlert className="h-4 w-4 shrink-0 text-[#B88F48] mt-0.5" />
          <div>
            <p className="font-semibold text-[var(--wb-text)]">Page Moderation</p>
            <p className="mt-1">
              Page owners can delete any wish or photo immediately inside their Owner Dashboard.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 py-16 sm:py-20">
        <Suspense fallback={<div className="py-12 text-center text-sm">Loading contact form...</div>}>
          <ContactFormInner />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
