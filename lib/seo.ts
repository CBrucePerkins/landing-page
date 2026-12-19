// Addresses and hreflang links for a page in each language. English pages
// have no prefix (/support); the others do (/de/support).
import { routing, type Locale } from "@/i18n/routing";

export const SITE = "https://musios.io";

/** "/support" in German is "/de/support"; the home page is "/" or "/de". */
export const localePath = (locale: string, path: string) =>
  locale === routing.defaultLocale ? path : `/${locale}${path === "/" ? "" : path}`;

/** canonical plus a link to the page in every language, and x-default to English. */
export function alternates(locale: string, path: string) {
  return {
    canonical: localePath(locale, path),
    languages: {
      ...Object.fromEntries(routing.locales.map((l) => [l, localePath(l, path)])),
      "x-default": localePath(routing.defaultLocale, path),
    },
  };
}

/** Open Graph's locale names. The Portuguese text is Brazilian. */
export const OG_LOCALE: Record<Locale, string> = {
  en: "en_US",
  da: "da_DK",
  de: "de_DE",
  es: "es_ES",
  fr: "fr_FR",
  pt: "pt_BR",
};
