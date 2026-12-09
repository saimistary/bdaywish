import { z } from "zod";

export const themeIdSchema = z.enum([
  "pastel-dreams",
  "elegant-gold",
  "midnight-celebration",
  "romantic-bloom",
  "minimal-elegance",
  "party-pop",
]);

export const visibilitySchema = z.enum(["public", "unlisted", "private"]);

export const moderationStatusSchema = z.enum(["pending", "approved", "rejected"]);

export const backgroundMusicSchema = z.enum(["none", "gentle-chime", "music-box"]);

export const pageSettingsSchema = z.object({
  headline: z.string().trim().max(160).default(""),
  personalMessage: z.string().trim().max(1200).default(""),
  accentColor: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Accent color must be a valid hex code")
    .default("#D6B779"),
  countdownEnabled: z.boolean().default(true),
  anonymousWishesEnabled: z.boolean().default(true),
  photoUploadsEnabled: z.boolean().default(true),
  requireApproval: z.boolean().default(true),
  publicGallery: z.boolean().default(true),
  submissionsEnabled: z.boolean().default(true),
  backgroundMusic: backgroundMusicSchema.default("none"),
});

export const signupSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").max(200),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password is too long")
    .regex(/[A-Za-z]/, "Password must include at least one letter")
    .regex(/[0-9]/, "Password must include at least one number"),
  displayName: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be under 80 characters"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").max(200),
  password: z.string().min(1, "Password is required").max(128),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").max(200),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(1).max(300).optional(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128)
    .regex(/[A-Za-z]/, "Password must include at least one letter")
    .regex(/[0-9]/, "Password must include at least one number"),
});

export const createPageSchema = z.object({
  birthday_person_name: z
    .string()
    .trim()
    .min(1, "Birthday person's name is required")
    .max(120, "Name must be under 120 characters"),
  birthday_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please provide a valid date (YYYY-MM-DD)"),
  age: z
    .union([z.number().int().min(0).max(150), z.null(), z.undefined()])
    .transform((val) => (val === undefined ? null : val)),
  description: z.string().trim().max(1000).default(""),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9][a-z0-9-]{2,64}$/, "Slug must be 3-65 lowercase letters, numbers, or hyphens")
    .optional(),
  theme: themeIdSchema.default("pastel-dreams"),
  visibility: visibilitySchema.default("public"),
  page_settings: pageSettingsSchema.partial().optional(),
});

export const updatePageSchema = z.object({
  birthday_person_name: z.string().trim().min(1).max(120).optional(),
  birthday_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  age: z.union([z.number().int().min(0).max(150), z.null()]).optional(),
  description: z.string().trim().max(1000).optional(),
  theme: themeIdSchema.optional(),
  visibility: visibilitySchema.optional(),
  page_settings: pageSettingsSchema.partial().optional(),
});

export const submitWishSchema = z.object({
  contributor_name: z.string().trim().max(100).default(""),
  relationship: z.string().trim().max(80).optional().nullable(),
  message: z
    .string()
    .trim()
    .min(2, "Please write a warm birthday message (at least 2 characters)")
    .max(3000, "Message must be under 3,000 characters"),
  anonymous: z.boolean().default(false),
  permission_confirmed: z.literal(true, {
    errorMap: () => ({
      message: "Please confirm you have permission to share this message and any photos.",
    }),
  }),
  honeypot: z.string().max(0, "Invalid submission").optional(),
});

export const moderationPatchSchema = z.object({
  moderation_status: moderationStatusSchema,
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(200),
  topic: z.enum(["general", "support", "privacy", "report-issue"]).default("general"),
  pageUrl: z.string().trim().max(300).optional(),
  message: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters")
    .max(3000),
});

export function sanitizePlainText(input: string): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[<>]/g, (ch) => (ch === "<" ? "‹" : "›"))
    .trim();
}
