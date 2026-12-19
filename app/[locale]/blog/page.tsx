import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { formatDate, getPosts } from "@/lib/blog";
import { englishOnly } from "@/lib/englishOnly";

const hasPosts = getPosts().length > 0;

export const metadata: Metadata = {
  title: "Blog: Running a Music Studio | MusiOS",
  description:
    "Practical writing for music teachers on lessons, practice, payments, policies and the business side of running a studio.",
  alternates: {
    canonical: "/blog",
    types: { "application/rss+xml": "/blog/feed.xml" },
  },
  // An empty blog page isn't worth a place in search results.
  robots: hasPosts ? undefined : { index: false, follow: true },
};

export default async function BlogIndex({ params }: { params: Promise<{ locale: string }> }) {
  englishOnly((await params).locale);
  const posts = getPosts();
  const [latest, ...rest] = posts;

  return (
    <>
      <Header onHome={false} current="/blog" />
      <main>
        <section className="bg-gradient-to-b from-brand-soft via-white to-white px-5 pb-10 pt-14 sm:pt-20">
          <div className="mx-auto max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-brand">Blog</p>
            <h1 className="mt-3 text-4xl font-black tracking-tight text-ink [text-wrap:balance] sm:text-5xl">
              Running a music studio
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-slate-600 [text-wrap:pretty]">
              Practical writing for music teachers on lessons, practice, payments, policies and the business side of
              teaching.
            </p>
          </div>
        </section>

        <section className="px-5 pb-24">
          <div className="mx-auto max-w-4xl">
            {!latest ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center">
                <p className="text-lg font-semibold text-ink">The first posts are on their way.</p>
                <p className="mt-2 text-slate-600">
                  In the meantime, the{" "}
                  <Link href="/free-resources" className="font-medium text-brand underline underline-offset-4">
                    free lesson schedule planner and studio policy template
                  </Link>{" "}
                  are ready to use.
                </p>
              </div>
            ) : (
              <>
                {/* The newest post gets the most room. */}
                <Link
                  href={`/blog/${latest.slug}`}
                  className="group block rounded-3xl border border-slate-200 bg-white p-7 shadow-[0_30px_60px_-45px_rgba(0,30,128,0.45)] transition-colors hover:border-brand/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:p-10"
                >
                  <p className="flex flex-wrap items-center gap-x-2 text-sm text-slate-500">
                    {latest.draft && <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-900">Draft</span>}
                    <span className="font-semibold text-brand">Latest</span>
                    <span aria-hidden>·</span>
                    <time dateTime={latest.date}>{formatDate(latest.date)}</time>
                    <span aria-hidden>·</span>
                    {latest.readingMinutes} min read
                  </p>
                  <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink [text-wrap:balance] group-hover:text-brand sm:text-4xl">
                    {latest.title}
                  </h2>
                  <p className="mt-3 max-w-2xl text-lg text-slate-600 [text-wrap:pretty]">{latest.description}</p>
                  <p className="mt-5 font-semibold text-brand">Read the post →</p>
                </Link>

                {rest.length > 0 && (
                  <ul className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
                    {rest.map((p) => (
                      <li key={p.slug}>
                        <Link href={`/blog/${p.slug}`} className="group block py-7 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
                          <p className="flex flex-wrap items-center gap-x-2 text-sm text-slate-500">
                            {p.draft && <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-900">Draft</span>}
                            <time dateTime={p.date}>{formatDate(p.date)}</time>
                            <span aria-hidden>·</span>
                            {p.readingMinutes} min read
                          </p>
                          <h2 className="mt-2 text-xl font-bold text-ink [text-wrap:balance] group-hover:text-brand sm:text-2xl">{p.title}</h2>
                          <p className="mt-2 text-slate-600 [text-wrap:pretty]">{p.description}</p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
