// Blog posts: one .mdx file per post in content/blog/. The file name is the
// address, so content/blog/missed-lessons.mdx is musios.io/blog/missed-lessons.
// See content/blog/README.md for how to write one.
//
// Everything here runs when the site is built, never in the browser, and every
// blog page is generated as static HTML, so the content folder isn't needed by
// the running server.
import fs from "fs";
import path from "path";
import matter from "gray-matter";

const DIR = path.join(process.cwd(), "content", "blog");
const WORDS_PER_MINUTE = 220;

// Who can appear as a post's author. A post picks one with `author: chris`.
export const AUTHORS = {
  chris: {
    name: "Chris Perkins",
    bio: "Guitar teacher and the founder of MusiOS.",
  },
} as const;
export type AuthorKey = keyof typeof AUTHORS;
const DEFAULT_AUTHOR: AuthorKey = "chris";

export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  /** yyyy-mm-dd */
  date: string;
  /** yyyy-mm-dd, when a post has been meaningfully revised. */
  updated?: string;
  author: (typeof AUTHORS)[AuthorKey];
  tags: string[];
  /** A path under public/, e.g. /assets/blog/missed-lessons.png. Optional. */
  image?: string;
  imageAlt?: string;
  draft: boolean;
  readingMinutes: number;
};

// Drafts show while running `npm run dev`, so you can preview them, and are
// left out of the production build entirely (no page, no sitemap, no feed).
const showDrafts = process.env.NODE_ENV !== "production";

const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

// gray-matter parses unquoted yyyy-mm-dd values as Date objects.
const toDate = (v: unknown) => (v instanceof Date ? v.toISOString().slice(0, 10) : v);

function readPost(file: string): PostMeta {
  const slug = file.replace(/\.mdx$/, "");
  const { data, content } = matter(fs.readFileSync(path.join(DIR, file), "utf8"));
  const date = toDate(data.date);
  const updated = toDate(data.updated);

  // Fail the build with a clear message rather than publishing a broken post.
  const problems = [
    typeof data.title !== "string" && "title",
    typeof data.description !== "string" && "description",
    !isDate(date) && "date (as yyyy-mm-dd)",
    updated !== undefined && !isDate(updated) && "updated (as yyyy-mm-dd)",
    data.author !== undefined && !(data.author in AUTHORS) && `author (one of: ${Object.keys(AUTHORS).join(", ")})`,
  ].filter(Boolean);
  if (problems.length) {
    throw new Error(`content/blog/${file} is missing or has an invalid: ${problems.join(", ")}`);
  }

  // Count the words people read, not import lines or component tags.
  const words = content
    .replace(/^(import|export) .*$/gm, "")
    .replace(/<[^>]+>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;

  return {
    slug,
    title: data.title,
    description: data.description,
    date: date as string,
    updated: updated as string | undefined,
    author: AUTHORS[(data.author as AuthorKey) ?? DEFAULT_AUTHOR],
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    image: typeof data.image === "string" ? data.image : undefined,
    imageAlt: typeof data.imageAlt === "string" ? data.imageAlt : undefined,
    draft: data.draft === true,
    readingMinutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
  };
}

/** Published posts, newest first (plus drafts when running `npm run dev`). */
export function getPosts(): PostMeta[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map(readPost)
    .filter((p) => showDrafts || !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

export function getPost(slug: string): PostMeta | undefined {
  return getPosts().find((p) => p.slug === slug);
}

/** Whether the blog has anything to show, for the menu and footer links. */
export const hasPosts = () => getPosts().length > 0;

export function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export const SITE_URL = "https://musios.io";
