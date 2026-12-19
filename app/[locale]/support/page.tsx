import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { alternates } from "@/lib/seo";
import Logo from "@/public/assets/logo.png";
import Footer from "@/components/Footer";
import FAQ from "@/components/FAQ";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Support.metadata" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: alternates(locale, "/support"),
  };
}

export default async function SupportPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Support");
  return (
    <div className="min-h-screen bg-white">
      {/* Deliberately not the marketing Header — that one's built around
          same-page anchor links (#hero, #pricing, ...) that don't exist
          here, same reasoning as LegalLayout for Privacy/Terms. */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
        <Link href="/">
          <Image src={Logo} alt="MusiOS" className="h-10 w-10 cursor-pointer" />
        </Link>
        <Link
          href="/"
          className="text-sm font-medium text-[#001E80] hover:underline"
        >
          {t("back")}
        </Link>
      </header>

      <main className="max-w-3xl mx-auto px-6 pt-16 pb-8 text-center">
        <h1 className="text-3xl md:text-4xl font-black mb-4 bg-gradient-to-b from-black to-[#002499] text-transparent bg-clip-text">
          {t("title")}
        </h1>
        <p className="text-lg text-slate-700">
          {t("lead")}
        </p>
        <a
          href="mailto:support@musios.io"
          className="mt-6 inline-block rounded-lg bg-[#002499] px-6 py-3 text-white font-medium hover:opacity-90 transition"
        >
          {t("email", { email: "support@musios.io" })}
        </a>
      </main>

      <section className="px-6 pb-24 pt-8">
        <h2 className="mb-8 text-center text-2xl font-bold">{t("faq")}</h2>
        <FAQ />
      </section>

      <Footer />
    </div>
  );
}
