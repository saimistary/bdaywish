import { describe, expect, it } from "vitest";
import {
  detectImageFormatFromBytes,
  generateSafeStoragePath,
  validateUploadedImage,
} from "@/lib/security/file-validation";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  getBirthdayCountdown,
  getWhatsAppShareUrl,
  slugifyName,
} from "@/lib/utils";
import {
  sanitizePlainText,
  signupSchema,
  submitWishSchema,
} from "@/lib/validation";

describe("Image Magic-Byte Validation", () => {
  it("accepts valid JPEG, PNG, and WebP signatures", () => {
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const png = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0,
    ]);
    const webp = Buffer.from("RIFF1234WEBP", "ascii");

    expect(detectImageFormatFromBytes(jpeg)).toEqual({
      mimeType: "image/jpeg",
      extension: "jpg",
    });
    expect(detectImageFormatFromBytes(png)).toEqual({
      mimeType: "image/png",
      extension: "png",
    });
    expect(detectImageFormatFromBytes(webp)).toEqual({
      mimeType: "image/webp",
      extension: "webp",
    });
  });

  it("rejects executable or text payloads disguised as JPEG", async () => {
    const fakeJpg = new File(
      [Buffer.from("<script>alert('xss')</script>", "utf-8")],
      "evil.jpg",
      { type: "image/jpeg" }
    );
    const res = await validateUploadedImage(fakeJpg, 5);
    expect(res.ok).toBe(false);
  });

  it("generates randomized storage paths without original filenames", () => {
    const p1 = generateSafeStoragePath("wishes/123", "png");
    const p2 = generateSafeStoragePath("wishes/123", "png");
    expect(p1).not.toBe(p2);
    expect(p1.startsWith("wishes/123/")).toBe(true);
    expect(p1.endsWith(".png")).toBe(true);
  });
});

describe("Birthday Countdown & Formatting Utilities", () => {
  it("reports 'today' on the exact local calendar birthday", () => {
    const now = new Date(2026, 6, 15, 14, 30, 0);
    const state = getBirthdayCountdown("2026-07-15", now);
    expect(state.phase).toBe("today");
  });

  it("reports positive countdown when birthday is upcoming", () => {
    const now = new Date(2026, 6, 10, 12, 0, 0);
    const state = getBirthdayCountdown("2026-07-15", now);
    expect(state.phase).toBe("upcoming");
    if (state.phase === "upcoming") {
      expect(state.days).toBe(4);
      expect(state.hours).toBe(12);
    }
  });

  it("reports 'passed' without negative numbers once birthday has passed", () => {
    const now = new Date(2026, 6, 18, 10, 0, 0);
    const state = getBirthdayCountdown("2026-07-15", now);
    expect(state.phase).toBe("passed");
    if (state.phase === "passed") {
      expect(state.daysSince).toBeGreaterThanOrEqual(1);
    }
  });

  it("formats WhatsApp share URL with required invitation message", () => {
    const url = getWhatsAppShareUrl("Sarah", "https://wishbloom.app/birthday/sarah-2026");
    expect(url).toContain("https://wa.me/?text=");
    expect(decodeURIComponent(url)).toContain(
      "I've created something special for Sarah! Send your birthday wishes and share your favourite memories here: https://wishbloom.app/birthday/sarah-2026"
    );
  });

  it("slugifies names cleanly", () => {
    expect(slugifyName("Sarah O'Connor!")).toBe("sarah-oconnor");
  });
});

describe("Validation, Sanitization & Rate Limiting", () => {
  it("enforces strong signup passwords and permission checkbox on wishes", () => {
    expect(
      signupSchema.safeParse({
        email: "host@example.com",
        password: "short",
        displayName: "Host",
      }).success
    ).toBe(false);

    expect(
      submitWishSchema.safeParse({
        contributor_name: "Alex",
        message: "Happy birthday!",
        anonymous: false,
        permission_confirmed: false,
      }).success
    ).toBe(false);
  });

  it("neutralizes angle brackets in plain text sanitization", () => {
    expect(sanitizePlainText("<script>hello</script>")).not.toContain("<script>");
  });

  it("enforces rate limit windows", () => {
    const key = `test-bucket-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    const third = checkRateLimit(key, 2, 60_000);
    expect(third.allowed).toBe(false);
    expect(third.retryAfterSeconds).toBeGreaterThanOrEqual(1);
  });
});
