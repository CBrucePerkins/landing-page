import type { Metadata } from "next";
import Footer from "@/components/Footer";
import { PhoneFrame } from "@/components/Frames";
import Header from "@/components/Header";
import PolicyBuilder from "@/components/PolicyBuilder";
import ResourceTrail from "@/components/ResourceTrail";
import Reveal from "@/components/Reveal";
import Screen from "@/components/Screen";
import SectionHeading from "@/components/SectionHeading";
import WaitlistButton from "@/components/WaitlistButton";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BETA_START } from "@/lib/beta";
import type { Locale } from "@/i18n/routing";
import { alternates, localePath, OG_LOCALE } from "@/lib/seo";

// openGraph replaces the root layout's block rather than merging with it,
// so the shared fields are repeated here. The share image comes from
// opengraph-image.png in this folder.
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "PolicyPage.metadata" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: alternates(locale, "/studio-policy-template"),
    openGraph: {
      title: t("shareTitle"),
      description: t("shareDescription"),
      url: localePath(locale, "/studio-policy-template"),
      siteName: "MusiOS",
      locale: OG_LOCALE[locale as Locale],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: t("shareTitle"),
      description: t("twitterDescription"),
    },
  };
}

// Practical reasoning behind each clause, so teachers can change the
// numbers with confidence rather than copying them blindly.
const ADVICE = ["time", "notice", "makeups", "yourself", "late", "parent"] as const;

export default async function StudioPolicyTemplate({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("PolicyPage");
  return (
    <>
      <Header onHome={false} current="/free-resources" />
      <main>
        <section className="relative overflow-hidden bg-gradient-to-b from-brand-soft via-white to-white print:hidden">
          <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-indigo-300/30 blur-3xl" />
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
            {/* On phones the form comes first, so offer a way straight to the policy. */}
            <a href="#policy" className="mt-6 inline-block font-semibold text-brand underline-offset-4 hover:underline lg:hidden">
              {t("readFirst")}
            </a>
          </div>
        </section>

        <section id="template" aria-label={t("trail")} className="mx-auto max-w-6xl px-5 pb-20">
          <PolicyBuilder />
          <p className="mt-6 max-w-3xl text-sm text-slate-500 print:hidden">
            {t("disclaimer")}
          </p>
        </section>

        <section className="bg-slate-50 px-5 py-20 sm:py-24 print:hidden">
          <Reveal>
            <SectionHeading eyebrow={t("advice.eyebrow")} title={t("advice.title")}>
              {t("advice.lead")}
            </SectionHeading>
          </Reveal>
          <div className="mx-auto mt-14 grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ADVICE.map((key, i) => (
              <Reveal key={key} delay={(i % 3) * 0.06} className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="text-lg font-bold text-ink [text-wrap:balance]">{t(`advice.items.${key}.title`)}</h3>
                <p className="mt-2 leading-relaxed text-slate-600">{t(`advice.items.${key}.body`)}</p>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="bg-ink px-5 py-20 text-white sm:py-24 print:hidden">
          <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1fr_auto]">
            <Reveal>
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-indigo-200">{t("agreed.eyebrow")}</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight [text-wrap:balance] sm:text-4xl">
                {t("agreed.title")}
              </h2>
              <p className="mt-5 max-w-xl text-lg text-indigo-100/80 [text-wrap:pretty]">
                {t("agreed.body1")}
              </p>
              <p className="mt-4 max-w-xl text-lg text-indigo-100/80 [text-wrap:pretty]">
                {t("agreed.body2")}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <WaitlistButton size="lg" variant="light" from="closing-cta" />
                <span className="text-sm text-indigo-100/70">{t("agreed.starts", { start: BETA_START })}</span>
              </div>
            </Reveal>
            <Reveal delay={0.1} className="mx-auto flex items-end gap-5">
              <PhoneFrame className="w-[150px] sm:w-[200px]" onDark>
                <Screen name="policy" label={t("agreed.shots.teacher.label")} alt={t("agreed.shots.teacher.alt")} sizes="200px" />
              </PhoneFrame>
              <PhoneFrame className="mb-10 w-[150px] sm:w-[200px]" onDark>
                <Screen name="student-policy" label={t("agreed.shots.student.label")} alt={t("agreed.shots.student.alt")} sizes="200px" />
              </PhoneFrame>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
