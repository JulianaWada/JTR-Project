import type { MetadataRoute } from "next";
import { BASE_PATH, url } from "@/lib/env";

/**
 * Served at /academy/robots.txt; next.config.ts also serves it at /robots.txt, where search engines look for it.
 * Only the public pages (home, course pages, teach with us) are for search; student, teacher and payment pages are not.
 */
export default function robots(): MetadataRoute.Robots {
  const privatePaths = [
    "/api/",
    "/learn",
    "/teach",
    "/pay",
    "/enrol",
    "/join",
    "/lessons",
    "/slides",
    "/render",
    "/certificates",
    "/verify/",
    "/login",
    "/signup",
    "/teacher-login",
  ];
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: privatePaths.map((p) => `${BASE_PATH}${p}`) }],
    sitemap: url("/sitemap.xml"),
  };
}
