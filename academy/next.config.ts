import type { NextConfig } from "next";

// Origins that forward /academy to this app (the JTR website), so form submissions from there are accepted.
const forwardedOrigins = (process.env.ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((o) => o.trim().replace(/^https?:\/\//, "").replace(/\/$/, ""))
  .filter(Boolean);

const nextConfig: NextConfig = {
  // The academy lives at /academy, on its own domain or behind the JTR website (Next.js multi-zones).
  basePath: "/academy",
  poweredByHeader: false,
  devIndicators: false,
  // PGlite (the embedded Postgres used for local demos and tests) ships WASM files that must not be bundled.
  serverExternalPackages: ["@electric-sql/pglite"],
  // This app lives in a folder of the website's repository; keep Next from treating the repo root as the project.
  turbopack: { root: import.meta.dirname },
  outputFileTracingRoot: import.meta.dirname,
  outputFileTracingIncludes: {
    "/**": ["./drizzle/**", "./public/brand/**"],
    // Paid course files are kept out of public/ and served only to students who paid (lib/course-files.ts).
    "/lessons/[...path]": ["./private/lessons/**"],
    "/slides/[...path]": ["./private/slides/**"],
  },
  // Visiting the academy's own address without /academy would otherwise be a 404.
  async redirects() {
    return [
      { source: "/", destination: "/academy", basePath: false, permanent: false },
      // Search engines look for robots.txt and the sitemap at the root of the address, outside /academy.
      // (Next.js can't rewrite outside basePath; Google follows a robots.txt redirect.)
      { source: "/robots.txt", destination: "/academy/robots.txt", basePath: false, permanent: true },
      { source: "/sitemap.xml", destination: "/academy/sitemap.xml", basePath: false, permanent: true },
    ];
  },
  experimental: {
    // 2 MB: room for a teacher's logo and photo (both shrunk in the browser first).
    serverActions: { bodySizeLimit: "2mb", allowedOrigins: ["jtr-project.vercel.app", "jtechright.com", "www.jtechright.com", ...forwardedOrigins] },
  },
};

export default nextConfig;
