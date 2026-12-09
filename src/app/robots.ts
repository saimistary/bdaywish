import type { MetadataRoute } from "next";
import { APP_CONFIG } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/how-it-works", "/features", "/about", "/contact", "/privacy", "/terms", "/birthday/"],
        disallow: ["/dashboard", "/api/", "/login", "/signup", "/forgot-password", "/verify-email", "/auth/"],
      },
    ],
    sitemap: `${APP_CONFIG.appUrl}/sitemap.xml`,
  };
}
