// The blog and the legal pages exist in English only (i18n/routing.ts,
// ENGLISH_ONLY). Under another language's address they're a 404; the other
// languages' pages link to the English ones instead.
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

export function englishOnly(locale: string) {
  if (locale !== "en") notFound();
  setRequestLocale("en");
}
