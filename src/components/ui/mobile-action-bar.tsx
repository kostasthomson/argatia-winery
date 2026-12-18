"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { SITE, mapsDirectionsUrl } from "@/lib/site";

const isField = (el: EventTarget | null) =>
  el instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);

/**
 * Sticky bottom bar on phones: call, directions, visit. Appears once the
 * hero is scrolled past and hides while a form field is focused (the on-screen
 * keyboard would cover it and it would block the field).
 */
export default function MobileActionBar() {
  const t = useTranslations("actionBar");
  const [pastHero, setPastHero] = useState(false);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.6);
    const onIn = (e: FocusEvent) => isField(e.target) && setTyping(true);
    const onOut = () => setTyping(false);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);

  const visible = pastHero && !typing;
  const item =
    "flex-1 py-3.5 text-center text-sm font-medium uppercase tracking-wider text-[var(--color-dark)] border-r border-[#e7dfd1] last:border-r-0 focus-visible:outline focus-visible:outline-[3px] focus-visible:-outline-offset-4 focus-visible:outline-[var(--color-dark)]";

  return (
    <nav
      aria-label={t("label")}
      // inert while hidden so links are not tabbable off-screen
      inert={!visible}
      className={`lg:hidden print:hidden fixed inset-x-0 bottom-0 z-30 flex bg-white shadow-[0_-2px_12px_rgba(0,0,0,0.12)] transition-transform duration-300 motion-reduce:transition-none ${visible ? "translate-y-0" : "translate-y-full"}`}
    >
      <a href={`tel:${SITE.phones[0].tel}`} className={item}>{t("call")}</a>
      <a href={mapsDirectionsUrl} target="_blank" rel="noopener noreferrer" className={item}>{t("directions")}</a>
      <Link href="/visit" className={`${item} bg-[var(--color-gold)]`}>{t("visit")}</Link>
    </nav>
  );
}
