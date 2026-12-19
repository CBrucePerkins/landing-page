"use client";

// The site's languages, each linking to this page in that language (or to
// its home page, for pages that exist in English only). Names are in their
// own language, so a visitor can find theirs whatever page they're on.
import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { localePath } from "@/lib/seo";
import { LANGUAGE_NAMES, isEnglishOnly, routing } from "@/i18n/routing";
import { rememberLanguage } from "./LanguageSuggestion";

export default function LanguageLinks({ label }: { label: string }) {
  const current = useLocale();
  const path = usePathname();
  const englishOnly = isEnglishOnly(path);
  return (
    <nav aria-label={label} className="flex shrink-0 flex-wrap items-center justify-center gap-x-4 gap-y-1 md:flex-nowrap">
      {routing.locales.map((locale) => (
        <a
          key={locale}
          href={localePath(locale, englishOnly && locale !== "en" ? "/" : path)}
          lang={locale}
          hrefLang={locale}
          onClick={() => rememberLanguage(locale)}
          aria-current={locale === current ? "true" : undefined}
          className="hover:text-white aria-[current=true]:font-semibold aria-[current=true]:text-white"
        >
          {LANGUAGE_NAMES[locale]}
        </a>
      ))}
    </nav>
  );
}
