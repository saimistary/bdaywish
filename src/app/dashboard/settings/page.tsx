"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, KeyRound, Save, Trash2 } from "lucide-react";
import type { AuthUser } from "@/types/wishbloom";

export default function DashboardSettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          setUser(d.user);
          setDisplayName(d.user.displayName);
        }
      })
      .catch(() => undefined);
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not update profile.");
      return;
    }
    setMessage("Display name updated.");
    router.refresh();
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not update password.");
      return;
    }
    setNewPassword("");
    setMessage("Password updated successfully.");
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== "DELETE") {
      setError('Please type "DELETE" to confirm permanent account deletion.');
      return;
    }
    const res = await fetch("/api/auth/account", { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Unable to delete account.");
      return;
    }
    router.push("/");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-serif-display text-3xl font-semibold sm:text-4xl">
          Account Settings
        </h1>
        <p className="mt-1 text-sm text-[var(--wb-text-muted)]">
          Manage your profile, password, and privacy controls.
        </p>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          <span>{message}</span>
        </div>
      )}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSaveProfile}
        className="rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-6 space-y-4"
      >
        <h2 className="font-serif-display text-2xl font-semibold">Profile</h2>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
            Email
          </label>
          <input
            type="email"
            disabled
            value={user?.email || ""}
            className="mt-1 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm opacity-70"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
            Display Name
          </label>
          <input
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-[#29252B] px-6 py-2.5 text-xs font-semibold text-[#FFF9F2] cursor-pointer"
        >
          <Save className="h-3.5 w-3.5 text-[#D6B779]" />
          Save Profile
        </button>
      </form>

      <form
        onSubmit={handlePasswordUpdate}
        className="rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-6 space-y-4"
      >
        <h2 className="font-serif-display text-2xl font-semibold">
          Change Password
        </h2>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
            New Password
          </label>
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="At least 8 characters with letter & number"
            className="mt-1 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--wb-border)] px-6 py-2.5 text-xs font-semibold hover:border-[#D6B779] cursor-pointer"
        >
          <KeyRound className="h-3.5 w-3.5 text-[#B88F48]" />
          Update Password
        </button>
      </form>

      <div className="rounded-3xl border border-red-200 bg-red-50/60 p-6 space-y-4">
        <h2 className="font-serif-display text-2xl font-semibold text-red-800">
          Delete Account
        </h2>
        <p className="text-xs leading-relaxed text-red-700">
          Deleting your account permanently removes your profile, all birthday pages,
          wishes, and uploaded photographs. Type <strong>DELETE</strong> to confirm.
        </p>
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            value={deleteConfirm}
            onChange={(e) => setDeleteConfirm(e.target.value)}
            placeholder="Type DELETE"
            className="rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs text-[#29252B] outline-none"
          />
          <button
            type="button"
            onClick={handleDeleteAccount}
            className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-5 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Permanently Delete Account
          </button>
        </div>
      </div>
    </div>
  );
}
