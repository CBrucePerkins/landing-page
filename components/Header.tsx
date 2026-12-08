import Image from "next/image";
import Logo from "@/public/assets/logo.png";
import MobileMenu from "./MobileMenu";
import WaitlistButton from "./WaitlistButton";
import { hasPosts } from "@/lib/blog";

const LINKS = [
  { href: "#features", label: "Features" },
  { href: "#students", label: "For students" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];

// Pages of their own, linked the same way from every page. `short` is shown
// on tablet widths, where the full label would crowd the bar. The blog link
// appears once there's a post to read. Each free tool's page passes
// current="/free-resources", so this link stays highlighted there too.
const pages = () => [
  ...(hasPosts() ? [{ href: "/blog", label: "Blog", short: "Blog" }] : []),
  { href: "/free-resources", label: "Free resources", short: "Resources" },
];

// On phones the links move into a menu behind a button next to the sign-up
// button, which stays in the bar so there's always one obvious action.
// On other pages (`onHome={false}`) the links point back to the home page's
// sections instead of anchors on the current page.
const Header = ({ onHome = true, current }: { onHome?: boolean; current?: string }) => {
  const extra = pages();
  // With the blog link too, "For students" waits for wider screens so the
  // bar still fits on one line on a tablet.
  const crowded = extra.length > 1;
  return (
  <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-md print:hidden">
    <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
      <a href={onHome ? "#top" : "/"} className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-ink">
        <Image src={Logo} alt="" className="h-9 w-9" priority />
        MusiOS
      </a>
      <nav aria-label="Main" className="hidden items-center gap-5 whitespace-nowrap text-sm font-medium text-slate-600 md:flex lg:gap-7">
        {LINKS.map((l) => (
          <a
            key={l.href}
            href={onHome ? l.href : `/${l.href}`}
            className={`transition-colors hover:text-brand ${crowded && l.href === "#students" ? "hidden lg:inline" : ""}`}
          >
            {l.label}
          </a>
        ))}
        {extra.map((l) => (
          <a
            key={l.href}
            href={l.href}
            aria-current={current === l.href ? "page" : undefined}
            className="transition-colors hover:text-brand aria-[current=page]:font-semibold aria-[current=page]:text-brand"
          >
            <span className="lg:hidden">{l.short}</span>
            <span className="hidden lg:inline">{l.label}</span>
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-1.5">
        <WaitlistButton size="sm" className="whitespace-nowrap" from="header">
          <span className="min-[400px]:hidden">Join the beta</span>
          <span className="hidden min-[400px]:inline">Join the closed beta</span>
        </WaitlistButton>
        <MobileMenu
          links={[
            ...LINKS.map((l) => ({ href: onHome ? l.href : `/${l.href}`, label: l.label })),
            ...extra.map((l) => ({ href: l.href, label: l.label, current: current === l.href })),
          ]}
        />
      </div>
    </div>
  </header>
  );
};

export default Header;
