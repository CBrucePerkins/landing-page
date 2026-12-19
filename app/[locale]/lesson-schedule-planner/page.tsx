import type { Metadata } from "next";
import Footer from "@/components/Footer";
import { PhoneFrame } from "@/components/Frames";
import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import ResourceTrail from "@/components/ResourceTrail";
import SchedulePlanner from "@/components/SchedulePlanner";
import Screen from "@/components/Screen";
import SectionHeading from "@/components/SectionHeading";
import WaitlistButton from "@/components/WaitlistButton";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BETA_START } from "@/lib/beta";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { alternates, localePath, OG_LOCALE } from "@/lib/seo";

// openGraph replaces the root layout's block rather than merging with it,
// so the shared fields are repeated here. The share image comes from
// opengraph-image.png in this folder.
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "PlannerPage.metadata" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: alternates(locale, "/lesson-schedule-planner"),
    openGraph: {
      title: t("shareTitle"),
      description: t("shareDescription"),
      url: localePath(locale, "/lesson-schedule-planner"),
      siteName: "MusiOS",
      locale: OG_LOCALE[locale as Locale],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: t("shareTitle"),
      description: t("twitterDescription"),
    },
  };
}

// A real sequence, so it's numbered.
const STEPS = ["hours", "students", "make"] as const;
const TIPS = ["every", "free", "group", "siblings", "again", "policy"] as const;

export default async function LessonSchedulePlanner({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("PlannerPage");
  return (
    <>
      <Header onHome={false} current="/free-resources" />
      <main>
        <section className="relative overflow-hidden bg-gradient-to-b from-brand-soft via-white to-white print:hidden">
          <div aria-hidden className="pointer-events-none absolute -left-40 -top-40 h-[480px] w-[480px] rounded-full bg-indigo-300/30 blur-3xl" />
          <div className="relative mx-auto max-w-3xl px-5 pb-12 pt-10 text-center md:pt-14">
            <ResourceTrail title={t("trail")} />
            <p className="mt-6 inline-flex rounded-full border border-brand/15 bg-white px-3 py-1 text-sm font-medium text-brand shadow-sm">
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

        <section id="planner" aria-label={t("trail")} className="mx-auto max-w-6xl px-5 pb-20">
          <SchedulePlanner />
          <p className="mt-6 max-w-3xl text-sm text-slate-500 print:hidden">
            {t("privacy")}
          </p>
        </section>

        <section className="bg-slate-50 px-5 py-20 sm:py-24 print:hidden">
          <Reveal>
            <SectionHeading eyebrow={t("how.eyebrow")} title={t("how.title")}>
              {t("how.lead")}
            </SectionHeading>
          </Reveal>
          <ol className="mx-auto mt-14 grid max-w-6xl gap-5 md:grid-cols-3">
            {STEPS.map((key, i) => (
              <li key={key} className="list-none">
                <Reveal delay={i * 0.06} className="h-full rounded-2xl border border-slate-200 bg-white p-6">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span>
                  <h3 className="mt-4 text-lg font-bold text-ink [text-wrap:balance]">{t(`how.steps.${key}.title`)}</h3>
                  <p className="mt-2 leading-relaxed text-slate-600">{t(`how.steps.${key}.body`)}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-white px-5 py-20 sm:py-24 print:hidden">
          <Reveal>
            <SectionHeading eyebrow={t("tips.eyebrow")} title={t("tips.title")}>
              {t("tips.lead")}
            </SectionHeading>
          </Reveal>
          <div className="mx-auto mt-14 grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TIPS.map((key, i) => (
              <Reveal key={key} delay={(i % 3) * 0.06} className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="text-lg font-bold text-ink [text-wrap:balance]">{t(`tips.items.${key}.title`)}</h3>
                <p className="mt-2 leading-relaxed text-slate-600">
                  {t.rich(`tips.items.${key}.body`, {
                    link: (chunks) => (
                      <Link href="/studio-policy-template" className="font-semibold text-brand underline-offset-4 hover:underline">
                        {chunks}
                      </Link>
                    ),
                  })}
                </p>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="bg-ink px-5 py-20 text-white sm:py-24 print:hidden">
          <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1fr_auto]">
            <Reveal>
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-indigo-200">{t("after.eyebrow")}</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight [text-wrap:balance] sm:text-4xl">
                {t("after.title")}
              </h2>
              <p className="mt-5 max-w-xl text-lg text-indigo-100/80 [text-wrap:pretty]">
                {t("after.body1")}
              </p>
              <p className="mt-4 max-w-xl text-lg text-indigo-100/80 [text-wrap:pretty]">
                {t("after.body2")}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <WaitlistButton size="lg" variant="light" from="closing-cta" />
                <span className="text-sm text-indigo-100/70">{t("after.starts", { start: BETA_START })}</span>
              </div>
            </Reveal>
            <Reveal delay={0.1} className="mx-auto flex items-end gap-5">
              <PhoneFrame className="w-[150px] sm:w-[200px]" onDark>
                <Screen name="schedule" label={t("after.shots.calendar.label")} alt={t("after.shots.calendar.alt")} sizes="200px" />
              </PhoneFrame>
              <PhoneFrame className="mb-10 w-[150px] sm:w-[200px]" onDark>
                <Screen name="request-student" label={t("after.shots.request.label")} alt={t("after.shots.request.alt")} sizes="200px" />
              </PhoneFrame>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
