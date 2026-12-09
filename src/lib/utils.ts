import { APP_CONFIG } from "@/lib/config";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function slugifyName(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return base || "celebration";
}

export function generateUniqueSlug(name: string, birthdayDate?: string): string {
  const base = slugifyName(name).slice(0, 36);
  const year = birthdayDate?.slice(0, 4) || String(new Date().getFullYear());
  const randomSuffix = Math.random().toString(36).slice(2, 6);
  return `${base}-${year}-${randomSuffix}`;
}

export function getBirthdayPageUrl(slug: string, origin?: string): string {
  const base = (origin || APP_CONFIG.appUrl).replace(/\/+$/, "");
  return `${base}/birthday/${encodeURIComponent(slug)}`;
}

export function getWhatsAppShareUrl(personName: string, pageUrl: string): string {
  const message = `I've created something special for ${personName}! Send your birthday wishes and share your favourite memories here: ${pageUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export type BirthdayCountdownState =
  | {
      phase: "upcoming";
      days: number;
      hours: number;
      minutes: number;
      seconds: number;
    }
  | {
      phase: "today";
      days: 0;
      hours: 0;
      minutes: 0;
      seconds: 0;
    }
  | {
      phase: "passed";
      daysSince: number;
    };

/**
 * Computes timezone-accurate local birthday countdown from YYYY-MM-DD.
 * Uses local calendar date so visitors see accurate local day transitions.
 */
export function getBirthdayCountdown(
  birthdayDateStr: string,
  now: Date = new Date()
): BirthdayCountdownState {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthdayDateStr);
  if (!match) {
    return { phase: "passed", daysSince: 0 };
  }

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);

  const targetStart = new Date(year, month, day, 0, 0, 0, 0);
  const targetEnd = new Date(year, month, day, 23, 59, 59, 999);

  if (now >= targetStart && now <= targetEnd) {
    return { phase: "today", days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  if (now < targetStart) {
    const diffMs = targetStart.getTime() - now.getTime();
    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return { phase: "upcoming", days, hours, minutes, seconds };
  }

  const diffDays = Math.max(
    1,
    Math.floor((now.getTime() - targetEnd.getTime()) / 86400000) + 1
  );
  return { phase: "passed", daysSince: diffDays };
}

export function formatFriendlyDate(dateInput: string): string {
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(dateInput)
    ? new Date(`${dateInput}T12:00:00`)
    : new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) {
    return dateInput;
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export function formatRelativeTime(dateInput: string): string {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return "";
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatFriendlyDate(dateInput);
}
