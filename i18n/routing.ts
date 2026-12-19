// The site's languages. English is the default and has no prefix
// (musios.io/pricing); the others live under their code (musios.io/de/...).
// Visitors are never redirected by their browser's language: a banner
// suggests their version instead (components/LanguageSuggestion.tsx).
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "da", "de", "es", "fr", "pt"],
  defaultLocale: "en",
  localePrefix: "as-needed",
  localeDetection: false,
  // No cookie: the address alone says which language a page is in.
  localeCookie: false,
  // hreflang links are written per page in its metadata (lib/seo.ts), since
  // the blog and the legal pages exist in English only.
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];

/** Pages that exist in English only. Under another language they 404. */
export const ENGLISH_ONLY = ["/blog", "/privacy", "/terms", "/dpa"];

export const isEnglishOnly = (path: string) => ENGLISH_ONLY.some((p) => path === p || path.startsWith(`${p}/`));

/** Each language's name in itself, for the language links. */
export const LANGUAGE_NAMES: Record<Locale, string> = {
  en: "English",
  da: "Dansk",
  de: "Deutsch",
  es: "Español",
  fr: "Français",
  pt: "Português",
};
