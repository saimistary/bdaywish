import type { MetadataRoute } from "next";
import { APP_CONFIG } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = APP_CONFIG.appUrl;
  const now = new Date();
  const routes = [
    "",
    "/how-it-works",
    "/features",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/birthday/sarah-2026",
  ];

  return routes.map((route) => ({
    url: `${base}${route}`,
    lastModified: now,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : 0.7,
  }));
}
