import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import Logo from "@/public/assets/logo.png";
import MobileMenu from "./MobileMenu";
import WaitlistButton from "./WaitlistButton";
import { hasPosts } from "@/lib/blog";
import { Link } from "@/i18n/navigation";

const SECTIONS = [
  { hash: "features", key: "features" },
  { hash: "students", key: "students" },
  { hash: "pricing", key: "pricing" },
  { hash: "faq", key: "faq" },
] as const;

// Pages of their own, linked the same way from every page. `short` is shown
// on tablet widths, where the full label would crowd the bar. The blog link
// appears once there's a post to read; the blog is in English only, so it
// always links to the English one. Each free tool's page passes
// current="/free-resources", so this link stays highlighted there too.
const pages = () => [
  ...(hasPosts() ? [{ href: "/blog", key: "blog", english: true }] : []),
  { href: "/free-resources", key: "resources", english: false },
];

// On phones the links move into a menu behind a button next to the sign-up
// button, which stays in the bar so there's always one obvious action.
// On other pages (`onHome={false}`) the links point back to the home page's
// sections instead of anchors on the current page.
const Header = ({ onHome = true, current }: { onHome?: boolean; current?: string }) => {
  const t = useTranslations("Header");
  const locale = useLocale();
  const extra = pages();
  // With the blog link too, "For students" waits for wider screens so the
  // bar still fits on one line on a tablet.
  const crowded = extra.length > 1;
  const home = locale === "en" ? "/" : `/${locale}`;
  const sectionHref = (hash: string) => (onHome ? `#${hash}` : `${home}#${hash}`);
  const pageHref = (l: { href: string; english: boolean }) => (l.english || locale === "en" ? l.href : `/${locale}${l.href}`);
  return (
  <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-md print:hidden">
    <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
      {onHome ? (
        <a href="#top" className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-ink">
          <Image src={Logo} alt="" className="h-9 w-9" priority />
          MusiOS
        </a>
      ) : (
        <Link href="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-ink">
          <Image src={Logo} alt="" className="h-9 w-9" priority />
          MusiOS
        </Link>
      )}
      <nav aria-label={t("mainNav")} className="hidden items-center gap-5 whitespace-nowrap text-sm font-medium text-slate-600 md:flex lg:gap-7">
        {SECTIONS.map((l) => (
          <a
            key={l.hash}
            href={sectionHref(l.hash)}
            className={`transition-colors hover:text-brand ${crowded && l.hash === "students" ? "hidden lg:inline" : ""}`}
          >
            {t(`sections.${l.key}`)}
          </a>
        ))}
        {extra.map((l) => (
          <a
            key={l.href}
            href={pageHref(l)}
            hrefLang={l.english && locale !== "en" ? "en" : undefined}
            aria-current={current === l.href ? "page" : undefined}
            className="transition-colors hover:text-brand aria-[current=page]:font-semibold aria-[current=page]:text-brand"
          >
            <span className="lg:hidden">{t(`pages.${l.key}.short`)}</span>
            <span className="hidden lg:inline">{t(`pages.${l.key}.label`)}</span>
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-1.5">
        <WaitlistButton size="sm" className="whitespace-nowrap" from="header">
          <span className="min-[400px]:hidden">{t("joinShort")}</span>
          <span className="hidden min-[400px]:inline">{t("join")}</span>
        </WaitlistButton>
        <MobileMenu
          links={[
            ...SECTIONS.map((l) => ({ href: sectionHref(l.hash), label: t(`sections.${l.key}`) })),
            ...extra.map((l) => ({ href: pageHref(l), label: t(`pages.${l.key}.label`), current: current === l.href })),
          ]}
        />
      </div>
    </div>
  </header>
  );
};

export default Header;
