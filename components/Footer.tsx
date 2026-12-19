import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import Logo from "@/public/assets/logo.png";
import { hasPosts } from "@/lib/blog";
import { Link } from "@/i18n/navigation";
import LanguageLinks from "./LanguageLinks";

// The blog and the legal pages are in English only, so on another
// language's pages they link to the English ones, with a note saying so.
// Plain links: English addresses have no prefix (next-intl's Link would add
// /en when switching language, which only redirects).
const Footer = () => {
  const t = useTranslations("Footer");
  const locale = useLocale();
  const year = new Date().getFullYear();
  const english = locale !== "en";
  const englishLink = (href: string, label: string) => (
    <a href={href} hrefLang={english ? "en" : undefined} className="hover:text-white">
      {label}
    </a>
  );

  return (
    <footer className="bg-black px-8 py-12 text-white md:px-20 xl:px-44 print:hidden">
      <div className="flex flex-col items-center gap-6 md:flex-row md:justify-between">
        <Image src={Logo} alt="MusiOS" className="h-10 w-10 cursor-pointer" />
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-gray-300/85">
          {hasPosts() && englishLink("/blog", t("blog"))}
          <Link href="/free-resources" className="hover:text-white">
            {t("resources")}
          </Link>
          <Link href="/lesson-schedule-planner" className="hover:text-white">
            {t("planner")}
          </Link>
          <Link href="/studio-policy-template" className="hover:text-white">
            {t("policy")}
          </Link>
          <Link href="/support" className="hover:text-white">
            {t("support")}
          </Link>
          {englishLink("/privacy", t("privacy"))}
          {englishLink("/terms", t("terms"))}
          {englishLink("/dpa", t("dpa"))}
        </div>
        <div className="text-center text-sm text-gray-300/85">{t("copyright", { year: String(year) })}</div>
      </div>
      <div className="mt-8 flex flex-col items-center gap-3 border-t border-white/10 pt-6 text-sm text-gray-300/85 md:flex-row md:justify-between">
        <LanguageLinks label={t("language")} />
        {english && <p className="max-w-xl text-center text-xs text-gray-400 md:text-right">{t("englishOnly")}</p>}
      </div>
    </footer>
  );
};

export default Footer;
