import { APP_CONFIG, isSupabaseAdminConfigured, isSupabaseConfigured } from "@/lib/config";
import { jsonOk } from "@/lib/api-helpers";

export async function GET() {
  return jsonOk({
    status: "ok",
    app: APP_CONFIG.appName,
    storageMode: isSupabaseConfigured() ? "supabase" : "local-dev",
    supabaseConfigured: isSupabaseConfigured(),
    supabaseAdminConfigured: isSupabaseAdminConfigured(),
    limits: {
      maxUploadMb: APP_CONFIG.maxUploadMb,
      maxPhotosPerWish: APP_CONFIG.maxPhotosPerWish,
    },
  });
}
