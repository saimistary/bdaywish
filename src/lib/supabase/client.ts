"use client";

import { createBrowserClient } from "@supabase/ssr";
import { APP_CONFIG, isSupabaseConfigured } from "@/lib/config";

export function createSupabaseBrowserClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }
  return createBrowserClient(
    APP_CONFIG.supabaseUrl,
    APP_CONFIG.supabaseAnonKey
  );
}
