import winesDataRaw from "@/data/wines.json";
import type { Wine } from "@/types/wine";

const loc = (locale: string) => (locale === "el" ? "el" : "en") as "el" | "en";

/** All wines in display order. */
export const wines = (winesDataRaw as Wine[])
  .slice()
  .sort((a, b) => a.order - b.order);

export const wineSlug = (wine: Wine, locale: string) =>
  locale === "el" ? wine.slug_el : wine.slug_en;

export function getWineBySlug(locale: string, slug: string): Wine | undefined {
  return wines.find((w) => wineSlug(w, locale) === slug);
}

/** Locale-resolved text fields of a wine (English falls back to Greek). */
export function localizeWine(wine: Wine, locale: string) {
  const l = loc(locale);
  const pick = <T,>(el: T, en: T | null | undefined) => (l === "el" ? el : (en ?? el));
  return {
    name: pick(wine.name_el, wine.name_en),
    typeLabel: pick(wine.typeLabel_el, wine.typeLabel_en),
    varieties: pick(wine.varieties_el, wine.varieties_en),
    blurb: pick(wine.blurb_el, wine.blurb_en),
    answer: pick(wine.answer_el, wine.answer_en),
    pairing: pick(wine.pairing_el, wine.pairing_en),
    ageing: l === "el" ? wine.ageing_el : (wine.ageing_en ?? wine.ageing_el),
    imageAlt: pick(wine.imageAlt_el, wine.imageAlt_en),
    lifestyleAlt: l === "el" ? wine.lifestyleAlt_el : (wine.lifestyleAlt_en ?? wine.lifestyleAlt_el),
    faq: wine.faq.map((f) => ({
      q: pick(f.q_el, f.q_en),
      a: pick(f.a_el, f.a_en),
    })),
  };
}

/** slug in `locale` → slug in the other language (for the language switcher). */
export function getWineSlugMap(locale: string): Record<string, string> {
  return Object.fromEntries(
    wines.map((w) =>
      locale === "el" ? [w.slug_el, w.slug_en] : [w.slug_en, w.slug_el],
    ),
  );
}
