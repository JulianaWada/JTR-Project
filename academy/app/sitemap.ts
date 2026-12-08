import type { MetadataRoute } from "next";
import { publishedCourses } from "@/lib/catalog";
import { getDb } from "@/lib/db";
import { url } from "@/lib/env";

export const dynamic = "force-dynamic";

/** The academy's public pages: home, teach with us and every course on sale. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  let courses: { slug: string }[] = [];
  try {
    courses = await publishedCourses(await getDb());
  } catch {
    // A database hiccup should not break the sitemap; the fixed pages are still listed.
  }
  return [
    { url: url(""), lastModified: now, changeFrequency: "weekly", priority: 1 },
    ...courses.map((c) => ({ url: url(`/courses/${c.slug}`), lastModified: now, changeFrequency: "weekly" as const, priority: 0.9 })),
    { url: url("/teach-with-us"), lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];
}
