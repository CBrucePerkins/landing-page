"use client";

// A small bar at the top of the page when the browser's language is one the
// site has and this page isn't in it: "Diese Seite gibt es auch auf Deutsch."
// It never redirects. It's written in the visitor's language, and it stays
// away once they've closed it or chosen a language (here or in the footer's
// language links), on this device.
import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { MdClose } from "react-icons/md";
import { usePathname } from "@/i18n/navigation";
import { localePath } from "@/lib/seo";
import { isEnglishOnly, routing, type Locale } from "@/i18n/routing";

export type Suggestion = { text: string; go: string; dismiss: string };

/** The language a visitor picked, in localStorage. */
export const CHOSEN_KEY = "musios-site-language";

export const rememberLanguage = (locale: string) => {
  try {
    localStorage.setItem(CHOSEN_KEY, locale);
  } catch {}
};

/** The first of the browser's languages that the site has. */
function browserLocale(): Locale | null {
  const tags = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of tags) {
    const base = (tag || "").toLowerCase().split("-")[0];
    if ((routing.locales as readonly string[]).includes(base)) return base as Locale;
  }
  return null;
}

export default function LanguageSuggestion({ messages }: { messages: Record<string, Suggestion> }) {
  const current = useLocale();
  const path = usePathname();
  const [suggest, setSuggest] = useState<Locale | null>(null);

  // After the first render only: the server can't know the browser's languages.
  useEffect(() => {
    let chosen: string | null = null;
    try {
      chosen = localStorage.getItem(CHOSEN_KEY);
    } catch {}
    const wanted = browserLocale();
    setSuggest(!chosen && wanted && wanted !== current ? wanted : null);
  }, [current]);

  // English-only pages (the blog, the legal pages) have no other version to offer.
  if (!suggest || isEnglishOnly(path)) return null;
  const m = messages[suggest];
  return (
    <div lang={suggest} className="border-b border-indigo-100 bg-brand-soft print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-1 px-5 py-2 text-sm text-ink">
        <span>{m.text}</span>
        <a
          href={localePath(suggest, path)}
          hrefLang={suggest}
          onClick={() => rememberLanguage(suggest)}
          className="font-semibold text-brand underline-offset-4 hover:underline"
        >
          {m.go}
        </a>
        <button
          type="button"
          onClick={() => {
            rememberLanguage(current);
            setSuggest(null);
          }}
          aria-label={m.dismiss}
          className="grid h-7 w-7 place-items-center rounded-lg text-slate-500 hover:bg-white hover:text-ink"
        >
          <MdClose className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
