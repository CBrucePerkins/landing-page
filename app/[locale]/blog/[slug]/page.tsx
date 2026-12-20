import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogPost from "@/components/blog/BlogPost";
import { getPost, getPosts } from "@/lib/blog";
import { englishOnly } from "@/lib/englishOnly";

// Every post is built ahead of time; any other /blog/... address is a 404.
// Posts are in English only, so /de/blog/... is a 404 too.
export const dynamicParams = false;

// Every post under every language. Next 16 builds none at all if this
// returns posts for English only and nothing for the others, so the
// English-only rule is applied when the page renders instead (englishOnly():
// /de/blog/... is a 404).
export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return {
    title: `${post.title} | MusiOS`,
    description: post.description,
    authors: [{ name: post.author.name }],
    keywords: post.tags,
    alternates: {
      canonical: `/blog/${post.slug}`,
      types: { "application/rss+xml": "/blog/feed.xml" },
    },
    // Drafts never reach production, but keep them out of search just in case.
    robots: post.draft ? { index: false, follow: false } : undefined,
    // openGraph replaces the root layout's block, so the shared fields are
    // repeated. The image comes from ./opengraph-image.tsx.
    openGraph: {
      title: post.title,
      description: post.description,
      url: `https://musios.io/blog/${post.slug}`,
      siteName: "MusiOS",
      locale: "en_US",
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [post.author.name],
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
    },
  };
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  englishOnly(locale);
  const post = getPost(slug);
  if (!post) notFound();

  const { default: Content } = await import(`@/content/blog/${slug}.mdx`);
  const more = getPosts()
    .filter((p) => p.slug !== slug)
    .slice(0, 2);

  return (
    <BlogPost post={post} more={more}>
      <Content />
    </BlogPost>
  );
}
