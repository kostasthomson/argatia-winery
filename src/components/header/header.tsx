"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations, useLocale } from "next-intl";
import { useParams } from "next/navigation";
import { usePathname, Link } from "@/i18n/navigation";
import { SITE } from "@/lib/site";

const NAV_LEFT = [
  { href: "/about", key: "about" },
  { href: "/vineyards", key: "vineyards" },
  { href: "/wines", key: "wines" },
] as const;

// TODO(phase 3): point "visit" at /visit once the Visit page exists.
const NAV_RIGHT = [
  { href: "/contact", key: "visit" },
  { href: "/news", key: "news" },
] as const;

const NAV_MOBILE = [
  { href: "/about", key: "about" },
  { href: "/vineyards", key: "vineyards" },
  { href: "/wines", key: "wines" },
  { href: "/contact", key: "visit" },
  { href: "/news", key: "news" },
  { href: "/contact", key: "contact" },
] as const;

/**
 * Site-wide fixed header.
 *
 * - ONE <nav> landmark on desktop (visually split around the logo with grid
 *   placement); the full-screen mobile menu is a second landmark that is only
 *   exposed while open.
 * - White logo over dark hero photos, gold logo once scrolled.
 * - Language switcher is a real <a hreflang> link.
 */
export default function Header({
  wineSlugs,
}: {
  /** slug in the current language → slug in the other language */
  wineSlugs: Record<string, string>;
}) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const otherLocale = locale === "el" ? "en" : "el";
  const pathname = usePathname();
  // Same page in the other language. Wine URLs have a different slug per language,
  // so they are rebuilt from the slug map; other pages pass through unchanged.
  const routeSlug = useParams().slug;
  const rawSlug = typeof routeSlug === "string" ? routeSlug : undefined;
  const switchHref = (
    pathname.startsWith("/wines/") && rawSlug
      ? {
          pathname: pathname.endsWith("/sheet") ? "/wines/[slug]/sheet" : "/wines/[slug]",
          params: { slug: wineSlugs[rawSlug] ?? rawSlug },
        }
      : pathname
  ) as React.ComponentProps<typeof Link>["href"];
  const [scrolled, setScrolled] = useState(false);
  const [hasHero, setHasHero] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Pages with a dark photo hero mark it with data-hero. Pages without
  // (404 etc.) get the solid header from the start.
  useEffect(() => {
    setHasHero(!!document.querySelector("[data-hero]"));
    setMenuOpen(false);
  }, [pathname]);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    burgerRef.current?.focus();
  }, []);

  // Menu open: lock page scroll, close on Escape, move focus inside.
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, closeMenu]);

  const overHero = hasHero && !scrolled;
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const hours = {
    opens: SITE.hours.opens,
    closes: SITE.hours.closes,
  };

  const linkColor = overHero ? "text-white" : "text-[var(--color-dark)]";
  const headerBg = overHero
    ? "bg-transparent"
    : "bg-white/95 backdrop-blur-sm shadow-md";

  const logo = (
    <Link
      href="/"
      aria-label={t("homeLabel")}
      className="col-start-2 row-start-1 justify-self-center"
    >
      <Image
        src={
          overHero
            ? "/images/brand/logo-white.png"
            : "/images/brand/logo-gold.png"
        }
        alt=""
        width={415}
        height={overHero ? 102 : 221}
        priority={overHero}
        className={`w-auto transition-all duration-300 ${overHero ? "h-9 md:h-12" : "h-14 md:h-16"}`}
      />
    </Link>
  );

  // "EL | EN": the current language is plain text, the other one is a real link.
  const renderLang = (colorClass: string) => (
    <span className={`text-xs tracking-widest font-medium whitespace-nowrap ${colorClass}`}>
      <span aria-hidden="true">
        <u className="underline-offset-4 decoration-[var(--color-gold)]">
          {locale.toUpperCase()}
        </u>{" "}
        |{" "}
      </span>
      <Link
        href={switchHref}
        locale={otherLocale}
        hrefLang={otherLocale}
        lang={otherLocale}
        aria-label={`${otherLocale.toUpperCase()}: ${t("switchTo")}`}
        className="underline-offset-4 hover:underline"
      >
        {otherLocale.toUpperCase()}
      </Link>
    </span>
  );

  return (
    <>
      <header
        className={`print:hidden fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${headerBg}`}
        style={
          {
            "--nav-accent": overHero ? "#f0dcb3" : "var(--color-gold-ink)",
          } as React.CSSProperties
        }
      >
        <div className="mx-auto px-6 max-w-[1280px]">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center h-20 md:h-24 gap-4">
            {/* Mobile: burger (left) */}
            <button
              ref={burgerRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t("openMenu")}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className={`md:hidden col-start-1 row-start-1 justify-self-start p-2 -ml-2 ${linkColor}`}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M3 7h18M3 12h18M3 17h18" />
              </svg>
            </button>

            {logo}

            {/* Desktop: single <nav>, split visually around the logo */}
            <nav aria-label={t("primary")} className="hidden md:contents">
              <ul className="col-start-1 row-start-1 flex items-center gap-7 justify-self-start">
                {NAV_LEFT.map(({ href, key }) => (
                  <li key={key}>
                    <Link
                      href={href}
                      aria-current={isActive(href) ? "page" : undefined}
                      className={`nav-link uppercase ${linkColor} ${isActive(href) ? "active" : ""}`}
                    >
                      {t(key)}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="col-start-3 row-start-1 flex items-center gap-6 justify-self-end">
                {NAV_RIGHT.map(({ href, key }) => (
                  <li key={key}>
                    <Link
                      href={href}
                      aria-current={isActive(href) && key !== "visit" ? "page" : undefined}
                      className={`nav-link uppercase ${linkColor} ${isActive(href) && key !== "visit" ? "active" : ""}`}
                    >
                      {t(key)}
                    </Link>
                  </li>
                ))}
                <li>{renderLang(linkColor)}</li>
                <li>
                  <Link
                    href="/contact"
                    className="btn btn-gold !py-2.5 !px-5 text-xs uppercase tracking-widest font-medium whitespace-nowrap"
                  >
                    {t("book")}
                  </Link>
                </li>
              </ul>
            </nav>

            {/* Mobile: language (right) */}
            <div className="md:hidden col-start-3 row-start-1 justify-self-end">
              {renderLang(linkColor)}
            </div>
          </div>
        </div>
      </header>

      {/* Full-screen mobile menu */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label={t("openMenu")}
        data-open={menuOpen}
        inert={!menuOpen}
        className="mobile-menu md:hidden fixed inset-0 z-50 bg-[var(--color-background)] flex flex-col px-7 pt-4 pb-7 overflow-y-auto"
      >
        <div className="flex items-center justify-between h-16 shrink-0">
          <Link href="/" onClick={() => setMenuOpen(false)} aria-label={t("homeLabel")}>
            <Image src="/images/brand/logo-gold.png" alt="" width={415} height={221} className="h-14 w-auto" />
          </Link>
          <button
            ref={closeRef}
            type="button"
            onClick={closeMenu}
            aria-label={t("closeMenu")}
            className="p-2 -mr-2 text-[var(--color-dark)]"
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>

        <nav aria-label={t("primary")} className="mt-6">
          <ul>
            {NAV_MOBILE.map(({ href, key }, i) => (
              <li key={`${key}-${i}`}>
                <Link
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className="block font-serif-display text-[1.9rem] leading-tight py-3 border-b border-[var(--color-gold-medium)] text-[var(--color-dark)]"
                >
                  {t(key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-auto pt-8 grid gap-3">
          <p className="text-sm text-center text-[var(--color-text-muted)]">
            {t("mobileHours", hours)}
          </p>
          <Link
            href="/contact"
            onClick={() => setMenuOpen(false)}
            className="btn btn-gold text-sm uppercase tracking-widest font-medium"
          >
            {t("book")}
          </Link>
          <p className="text-center text-sm text-[var(--color-dark)]">{renderLang("text-[var(--color-dark)]")}</p>
        </div>
      </div>
    </>
  );
}
