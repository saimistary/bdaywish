"use client";

import type { BackgroundMusicOption } from "@/types/wishbloom";

/**
 * Self-contained Web Audio API music-box synthesizer.
 * Plays an original gentle celebratory arpeggio loop only when explicitly
 * triggered by the visitor's Play button (never autoplays, zero external copyrighted files).
 */
export class CelebrationMusicPlayer {
  private ctx: AudioContext | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private playing = false;
  private step = 0;

  private readonly gentleNotes = [523.25, 659.25, 783.99, 987.77, 783.99, 659.25];
  private readonly musicBoxNotes = [587.33, 739.99, 880.0, 1174.66, 880.0, 739.99];

  isPlaying(): boolean {
    return this.playing;
  }

  start(mode: BackgroundMusicOption): void {
    if (mode === "none" || this.playing) return;
    if (typeof window === "undefined") return;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    this.playing = true;
    const notes = mode === "music-box" ? this.musicBoxNotes : this.gentleNotes;

    const playNote = () => {
      if (!this.ctx || !this.playing) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = mode === "music-box" ? "triangle" : "sine";
      osc.frequency.value = notes[this.step % notes.length] ?? 523.25;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.035, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.9);
      this.step += 1;
    };

    playNote();
    this.timer = setInterval(playNote, 750);
  }

  stop(): void {
    this.playing = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
