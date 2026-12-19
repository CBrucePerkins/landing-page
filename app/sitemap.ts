import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/blog";
import { routing } from "@/i18n/routing";
import { localePath } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://musios.io";
  const posts = getPosts().filter((p) => !p.draft);

  const blog: MetadataRoute.Sitemap = posts.length
    ? [
        { url: `${base}/blog`, lastModified: new Date(posts[0].date), changeFrequency: "weekly", priority: 0.7 },
        ...posts.map((p) => ({
          url: `${base}/blog/${p.slug}`,
          lastModified: new Date(p.updated ?? p.date),
          changeFrequency: "monthly" as const,
          priority: 0.6,
        })),
      ]
    : [];

  // Pages in every language: one entry per language, each listing the others.
  const translated = (path: string, changeFrequency: "weekly" | "monthly", priority: number): MetadataRoute.Sitemap =>
    routing.locales.map((locale) => ({
      url: `${base}${localePath(locale, path)}`.replace(/\/$/, ""),
      lastModified: new Date(),
      changeFrequency,
      priority,
      alternates: {
        languages: Object.fromEntries(routing.locales.map((l) => [l, `${base}${localePath(l, path)}`.replace(/\/$/, "")])),
      },
    }));

  return [
    ...translated("/", "weekly", 1),
    ...translated("/free-resources", "monthly", 0.8),
    ...translated("/lesson-schedule-planner", "monthly", 0.8),
    ...translated("/studio-policy-template", "monthly", 0.8),
    ...translated("/support", "monthly", 0.5),
    // English only.
    {
      url: `${base}/privacy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${base}/terms`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${base}/dpa`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    ...blog,
  ];
}
