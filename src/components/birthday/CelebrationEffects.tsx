"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";

export function fireCelebrationConfetti(colors: string[]) {
  if (typeof window === "undefined") return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  confetti({
    particleCount: 55,
    spread: 68,
    origin: { y: 0.6 },
    colors,
    disableForReducedMotion: true,
  });
}

export function CelebrationEffects({
  active,
  colors,
}: {
  active: boolean;
  colors: string[];
}) {
  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => {
      fireCelebrationConfetti(colors);
    }, 450);
    return () => clearTimeout(timer);
  }, [active, colors]);

  return null;
}
