import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { alternates, localePath, OG_LOCALE } from "@/lib/seo";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import WaitlistButton from "@/components/WaitlistButton";
import { BETA_START } from "@/lib/beta";
import { formatDate, getPosts } from "@/lib/blog";
import { RESOURCES } from "@/lib/resources";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "FreeResources.metadata" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: alternates(locale, "/free-resources"),
    openGraph: {
      title: t("shareTitle"),
      description: t("shareDescription"),
      url: localePath(locale, "/free-resources"),
      siteName: "MusiOS",
      locale: OG_LOCALE[locale as Locale],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: t("shareTitle"),
      description: t("shareDescription"),
    },
  };
}

// Small drawings of each tool, built from the same colors as the tools.
function PlannerArt() {
  // [day, start row, rows, class?]
  const blocks: [number, number, number, boolean?][] = [
    [0, 0, 2], [0, 2, 3], [0, 5, 2],
    [1, 0, 2], [1, 2, 2], [1, 4, 4, true],
    [2, 1, 3], [2, 4, 2],
    [3, 0, 2], [3, 2, 4, true], [3, 6, 2],
    [4, 2, 2], [4, 4, 3],
  ];
  return (
    <div aria-hidden className="grid h-full grid-cols-5 gap-1.5 rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
      {[0, 1, 2, 3, 4].map((d) => (
        <div key={d} className="relative rounded-md bg-slate-50" style={{ backgroundImage: "linear-gradient(to bottom, rgba(148,163,184,.25) 1px, transparent 1px)", backgroundSize: "100% 12.5%" }}>
          {blocks
            .filter((b) => b[0] === d)
            .map(([, start, rows, group]) => (
              <div
                key={start}
                className={`absolute inset-x-1 rounded ${group ? "bg-gradient-to-br from-violet-600 to-indigo-700" : "bg-gradient-to-br from-brand to-indigo-600"}`}
                style={{ top: `calc(${start * 12.5}% + 2px)`, height: `calc(${rows * 12.5}% - 4px)` }}
              />
            ))}
        </div>
      ))}
    </div>
  );
}

function PolicyArt() {
  return (
    <div aria-hidden className="h-full rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="h-3 w-2/3 rounded-full bg-ink/80" />
      <div className="mt-4 space-y-2">
        <div className="h-2 w-full rounded-full bg-slate-200" />
        <div className="h-2 w-11/12 rounded-full bg-slate-200" />
        <div className="flex gap-2">
          <div className="h-2 w-1/3 rounded-full bg-slate-200" />
          <div className="h-2 w-1/4 rounded-full bg-amber-200" />
          <div className="h-2 w-1/4 rounded-full bg-slate-200" />
        </div>
      </div>
      <div className="mt-5 h-2.5 w-1/3 rounded-full bg-ink/60" />
      <div className="mt-3 space-y-2">
        <div className="h-2 w-full rounded-full bg-slate-200" />
        <div className="flex gap-2">
          <div className="h-2 w-1/2 rounded-full bg-slate-200" />
          <div className="h-2 w-1/5 rounded-full bg-amber-200" />
        </div>
      </div>
    </div>
  );
}

const ART: Record<string, () => JSX.Element> = {
  "/lesson-schedule-planner": PlannerArt,
  "/studio-policy-template": PolicyArt,
};

export default async function FreeResources({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("FreeResources");
  const posts = getPosts().slice(0, 3);
  return (
    <>
      <Header onHome={false} current="/free-resources" />
      <main>
        <section className="relative overflow-hidden bg-gradient-to-b from-brand-soft via-white to-white">
          <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-indigo-300/30 blur-3xl" />
          <div className="relative mx-auto max-w-3xl px-5 pb-14 pt-14 text-center md:pt-20">
            <p className="inline-flex rounded-full border border-brand/15 bg-white px-3 py-1 text-sm font-medium text-brand shadow-sm">
              {t("eyebrow")}
            </p>
            <h1 className="mt-5 text-4xl font-black tracking-tight text-ink [text-wrap:balance] sm:text-5xl lg:text-6xl">
              {t("title")}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600 [text-wrap:pretty]">
              {t("lead")}
            </p>
          </div>
        </section>

        <section aria-label={t("toolsLabel")} className="mx-auto grid max-w-6xl gap-6 px-5 pb-20 md:grid-cols-2">
          {RESOURCES.map((r) => {
            const Art = ART[r.href];
            return (
              <Link
                key={r.href}
                href={r.href}
                className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white transition-shadow hover:shadow-[0_30px_60px_-40px_rgba(0,30,128,0.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
              >
                <div className="h-56 bg-gradient-to-br from-brand-soft to-indigo-50 p-6 sm:p-8">{Art && <Art />}</div>
                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <h2 className="text-2xl font-extrabold tracking-tight text-ink">{t(`tools.${r.key}.title`)}</h2>
                  <p className="mt-3 flex-1 leading-relaxed text-slate-600">{t(`tools.${r.key}.body`)}</p>
                  <span className="mt-6 inline-flex items-center gap-2 font-semibold text-brand">
                    {t(`tools.${r.key}.cta`)} <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </div>
              </Link>
            );
          })}
        </section>

        {posts.length > 0 && (
          <section className="bg-slate-50 px-5 py-20">
            <div className="mx-auto max-w-4xl">
              <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{t("blog")}</h2>
              {/* The blog is in English only. */}
              <ul lang="en" className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
                {posts.map((p) => (
                  <li key={p.slug}>
                    <a href={`/blog/${p.slug}`} hrefLang={locale === "en" ? undefined : "en"} className="group block py-5">
                      <p className="text-sm text-slate-500">
                        <time dateTime={p.date}>{formatDate(p.date)}</time>
                      </p>
                      <p className="mt-1 text-lg font-bold text-ink group-hover:text-brand">{p.title}</p>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section className="px-5 py-20 sm:py-24">
          <Reveal className="mx-auto max-w-5xl">
            <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-dark to-brand px-8 py-14 text-center text-white sm:px-16">
              <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
              <h2 className="relative text-3xl font-extrabold tracking-tight [text-wrap:balance] sm:text-4xl">
                {t("closingTitle")}
              </h2>
              <p className="relative mx-auto mt-4 max-w-xl text-lg text-indigo-100/85 [text-wrap:pretty]">
                {t("closingBody", { start: BETA_START })}
              </p>
              <WaitlistButton size="lg" variant="light" className="relative mt-8" from="closing-cta" />
            </div>
          </Reveal>
        </section>
      </main>
      <Footer />
    </>
  );
}
