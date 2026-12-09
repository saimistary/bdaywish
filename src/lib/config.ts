export const APP_CONFIG = {
  appName: "WishBloom",
  tagline: "Every wish becomes a memory.",
  appUrl: (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/+$/, ""),
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || "",
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "",
  sessionSecret:
    process.env.WISHBLOOM_SESSION_SECRET?.trim() ||
    "wishbloom-local-dev-secret-do-not-use-in-production",
  maxUploadMb: Number(process.env.NEXT_PUBLIC_MAX_UPLOAD_MB || "8"),
  maxPhotosPerWish: Number(process.env.NEXT_PUBLIC_MAX_PHOTOS_PER_WISH || "6"),
  storageBucket: process.env.WISHBLOOM_STORAGE_BUCKET?.trim() || "birthday-memories",
} as const;

export function isSupabaseConfigured(): boolean {
  return Boolean(APP_CONFIG.supabaseUrl && APP_CONFIG.supabaseAnonKey);
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(
    APP_CONFIG.supabaseUrl &&
      APP_CONFIG.supabaseAnonKey &&
      APP_CONFIG.supabaseServiceRoleKey
  );
}
