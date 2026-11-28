// The page around one blog post: title, byline, the post itself, the author,
// more posts, and the sign-up. The post's own text comes in as `children`
// (rendered from its .mdx file with the styles in mdx-components.tsx).
import Link from "next/link";
import CTA from "../CTA";
import Footer from "../Footer";
import Header from "../Header";
import { formatDate, SITE_URL, type PostMeta } from "@/lib/blog";

function PostCard({ post }: { post: PostMeta }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-brand/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <p className="text-sm text-slate-500">
        <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readingMinutes} min read
      </p>
      <h3 className="mt-2 text-lg font-bold text-ink [text-wrap:balance] group-hover:text-brand">{post.title}</h3>
      <p className="mt-2 line-clamp-3 text-slate-600">{post.description}</p>
    </Link>
  );
}

export default function BlogPost({
  post,
  more,
  children,
}: {
  post: PostMeta;
  /** Other posts to suggest at the end (a couple is plenty). */
  more: PostMeta[];
  children: React.ReactNode;
}) {
  const url = `${SITE_URL}/blog/${post.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.description,
        datePublished: post.date,
        dateModified: post.updated ?? post.date,
        author: { "@type": "Person", name: post.author.name },
        publisher: { "@type": "Organization", name: "MusiOS", logo: { "@type": "ImageObject", url: `${SITE_URL}/assets/logo.png` } },
        mainEntityOfPage: url,
        image: post.image ? `${SITE_URL}${post.image}` : `${url}/opengraph-image`,
        keywords: post.tags.join(", ") || undefined,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
          { "@type": "ListItem", position: 3, name: post.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header onHome={false} current="/blog" />
      <main>
        <article>
          <header className="bg-gradient-to-b from-brand-soft via-white to-white px-5 pb-4 pt-12 sm:pt-16">
            <div className="mx-auto max-w-2xl">
              <nav aria-label="Breadcrumb" className="text-sm font-medium">
                <Link href="/blog" className="text-brand underline-offset-4 hover:underline">
                  ← Blog
                </Link>
              </nav>
              {post.draft && (
                <p className="mt-4 inline-flex rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-900">
                  Draft: only visible while running the site locally
                </p>
              )}
              <h1 className="mt-5 text-4xl font-black leading-[1.08] tracking-tight text-ink [text-wrap:balance] sm:text-5xl">
                {post.title}
              </h1>
              <p className="mt-5 text-xl leading-relaxed text-slate-600 [text-wrap:pretty]">{post.description}</p>
              <p className="mt-6 flex flex-wrap gap-x-2 text-[15px] text-slate-500">
                <span className="font-semibold text-ink">{post.author.name}</span>
                <span aria-hidden>·</span>
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                <span aria-hidden>·</span>
                <span>{post.readingMinutes} min read</span>
                {post.updated && (
                  <>
                    <span aria-hidden>·</span>
                    <span>
                      Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time>
                    </span>
                  </>
                )}
              </p>
            </div>
          </header>

          {post.image && (
            <div className="mx-auto mt-6 max-w-3xl px-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.image} alt={post.imageAlt ?? ""} className="w-full rounded-2xl border border-slate-200" />
            </div>
          )}

          <div className="mx-auto max-w-2xl px-5 pb-16 text-[18px] leading-[1.75] text-slate-700 [&>*:first-child]:mt-6">
            {children}
          </div>

          <footer className="mx-auto max-w-2xl px-5 pb-20">
            <div className="flex flex-col gap-3 border-t border-slate-200 pt-8 sm:flex-row sm:items-baseline sm:justify-between">
              <p className="text-slate-600">
                Written by <span className="font-semibold text-ink">{post.author.name}</span>. {post.author.bio}
              </p>
              {post.tags.length > 0 && (
                <ul className="flex flex-wrap gap-2" aria-label="Topics">
                  {post.tags.map((t) => (
                    <li key={t} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
                      {t}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </footer>
        </article>

        {more.length > 0 && (
          <section aria-labelledby="more-posts" className="bg-slate-50 px-5 py-16">
            <div className="mx-auto max-w-4xl">
              <h2 id="more-posts" className="text-2xl font-extrabold tracking-tight text-ink">
                More from the blog
              </h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {more.map((p) => (
                  <PostCard key={p.slug} post={p} />
                ))}
              </div>
            </div>
          </section>
        )}

        <div className="pt-20">
          <CTA />
        </div>
      </main>
      <Footer />
    </>
  );
}

export { PostCard };
