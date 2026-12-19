"use client";

import { useEffect, useRef, useState } from "react";
import { MdClose, MdMenu } from "react-icons/md";
import { useTranslations } from "next-intl";

// The site's links on phones, where the header has no room for them. A
// button in the header opens a panel just below it. It closes when a link is
// chosen, on Escape, or on a tap anywhere else.
export default function MobileMenu({ links }: { links: { href: string; label: string; current?: boolean }[] }) {
  const t = useTranslations("MobileMenu");
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !button.current?.contains(t)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    // Turning the phone, or widening the window past the point where the
    // header shows its own links, closes it too.
    const wide = window.matchMedia("(min-width: 768px)");
    const onWide = () => wide.matches && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    wide.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? t("close") : t("open")}
        onClick={() => setOpen((o) => !o)}
        className="grid h-10 w-10 place-items-center rounded-xl text-ink transition-colors hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        {open ? <MdClose className="h-6 w-6" aria-hidden /> : <MdMenu className="h-6 w-6" aria-hidden />}
      </button>
      <div
        ref={panel}
        id="mobile-menu"
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-slate-200 bg-white shadow-[0_24px_40px_-24px_rgba(11,16,38,0.35)]"
      >
        <nav aria-label={t("nav")} className="mx-auto max-w-6xl px-3 py-2">
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={l.current ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className="flex items-center rounded-xl px-3 py-3 text-base font-semibold text-ink transition-colors hover:bg-brand-soft hover:text-brand aria-[current=page]:text-brand"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
