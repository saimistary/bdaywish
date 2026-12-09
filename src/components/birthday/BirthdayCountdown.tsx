"use client";

import { useEffect, useState } from "react";
import { PartyPopper, Sparkles } from "lucide-react";
import { formatFriendlyDate, getBirthdayCountdown } from "@/lib/utils";
import type { BirthdayThemeConfig } from "@/lib/themes";

interface BirthdayCountdownProps {
  birthdayDate: string;
  personName: string;
  theme: BirthdayThemeConfig;
  accentColor: string;
}

export function BirthdayCountdown({
  birthdayDate,
  personName,
  theme,
  accentColor,
}: BirthdayCountdownProps) {
  const [countdown, setCountdown] = useState(() =>
    getBirthdayCountdown(birthdayDate)
  );

  useEffect(() => {
    setCountdown(getBirthdayCountdown(birthdayDate));
    const timer = setInterval(() => {
      setCountdown(getBirthdayCountdown(birthdayDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [birthdayDate]);

  if (countdown.phase === "today") {
    return (
      <div
        className="mx-auto max-w-xl rounded-3xl border px-6 py-5 text-center shadow-sm"
        style={{
          backgroundColor: theme.cardBg,
          borderColor: accentColor,
          color: theme.textPrimary,
        }}
      >
        <div className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-widest" style={{ color: accentColor }}>
          <PartyPopper className="h-4 w-4" />
          It&apos;s Celebration Day!
        </div>
        <p className="mt-1.5 font-serif-display text-2xl font-semibold">
          Happy Birthday, {personName}! 🎉
        </p>
        <p className="mt-1 text-xs" style={{ color: theme.textSecondary }}>
          Leave a wish below to make today unforgettable.
        </p>
      </div>
    );
  }

  if (countdown.phase === "passed") {
    return (
      <div
        className="mx-auto max-w-xl rounded-3xl border px-6 py-4 text-center"
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.cardBorder,
          color: theme.textPrimary,
        }}
      >
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest" style={{ color: accentColor }}>
          <Sparkles className="h-3.5 w-3.5" />
          Birthday Memories Archive
        </div>
        <p className="mt-1 text-sm" style={{ color: theme.textSecondary }}>
          Celebrated on {formatFriendlyDate(birthdayDate)} — explore every heartfelt
          wish and memory below.
        </p>
      </div>
    );
  }

  const units = [
    { label: "Days", value: String(countdown.days).padStart(2, "0") },
    { label: "Hours", value: String(countdown.hours).padStart(2, "0") },
    { label: "Minutes", value: String(countdown.minutes).padStart(2, "0") },
    { label: "Seconds", value: String(countdown.seconds).padStart(2, "0") },
  ];

  return (
    <div className="mx-auto max-w-lg space-y-2.5 text-center">
      <p
        className="text-[11px] font-semibold uppercase tracking-[0.2em]"
        style={{ color: theme.textSecondary }}
      >
        Countdown to {formatFriendlyDate(birthdayDate)}
      </p>
      <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
        {units.map((u) => (
          <div
            key={u.label}
            className="rounded-2xl border py-3 px-2 shadow-2xs backdrop-blur-sm"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.cardBorder,
              color: theme.textPrimary,
            }}
          >
            <div className="font-serif-display text-2xl sm:text-3xl font-semibold tabular-nums">
              {u.value}
            </div>
            <div
              className="mt-0.5 text-[10px] font-medium uppercase tracking-wider"
              style={{ color: theme.textSecondary }}
            >
              {u.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
