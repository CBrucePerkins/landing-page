import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import "../globals.css";
import { twMerge } from "tailwind-merge";
import Analytics from "@/components/Analytics";
import LanguageSuggestion, { type Suggestion } from "@/components/LanguageSuggestion";
import { WaitlistProvider } from "@/components/WaitlistContext";
import { BETA_START } from "@/lib/beta";
import { routing, type Locale } from "@/i18n/routing";
import { alternates, OG_LOCALE, SITE, localePath } from "@/lib/seo";

const dmSans = DM_Sans({ subsets: ["latin", "latin-ext"] });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Search results show `title` and `description`; link previews (Facebook,
// Messenger, iMessage, Slack) show the openGraph/twitter versions with the
// image from opengraph-image.png and twitter-image.png. Lead with files and
// practice, the headline feature. Pages that set their own title and
// alternates replace these.
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const shareDescription = t("shareDescription", { start: BETA_START });
  return {
    metadataBase: new URL(SITE),
    title: t("searchTitle"),
    description: t("description"),
    openGraph: {
      title: t("shareTitle"),
      description: shareDescription,
      url: localePath(locale, "/"),
      siteName: "MusiOS",
      locale: OG_LOCALE[locale as Locale],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: t("shareTitle"),
      description: shareDescription,
    },
    icons: {
      icon: "/favicon.ico",
      apple: "/apple-icon.png",
    },
    alternates: alternates(locale, "/"),
  };
}

// Organization/WebSite structured data — kept to verifiable facts only
// (name, url, logo). Deliberately no SoftwareApplication/Offer schema yet:
// pricing is still shown as "Coming soon" with no live numbers, and
// fabricating price data in structured markup would be worse than omitting
// it. Add that once real prices are published.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "MusiOS",
      url: "https://musios.io",
      logo: "https://musios.io/assets/logo.png",
    },
    {
      "@type": "WebSite",
      name: "MusiOS",
      url: "https://musios.io",
    },
  ],
};

// The suggestion banner speaks the visitor's language, not the page's, so it
// gets its few words in every language.
async function suggestions(): Promise<Record<string, Suggestion>> {
  const entries = await Promise.all(
    routing.locales.map(async (l) => {
      const t = await getTranslations({ locale: l, namespace: "LanguageSuggestion" });
      return [l, { text: t("text"), go: t("go"), dismiss: t("dismiss") }] as const;
    })
  );
  return Object.fromEntries(entries);
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <html lang={locale}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Analytics />
      </head>
      <body className={twMerge(dmSans.className, "antialiased")}>
        <NextIntlClientProvider>
          <LanguageSuggestion messages={await suggestions()} />
          <WaitlistProvider>
            {children}
          </WaitlistProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
