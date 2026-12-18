import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

type Href = Parameters<typeof getPathname>[0]["href"];

/** Localized path for a route in a locale, e.g. ("el", "/wines") → "/el/krasia". */
export function localizedPath(locale: string, href: Href): string {
  return getPathname({ locale: locale as (typeof routing.locales)[number], href });
}

/**
 * Canonical + hreflang alternates. `hrefs` gives the route per locale (the slug
 * of a wine differs per language). Includes x-default → Greek (the primary language).
 */
export function localizedAlternates(
  locale: string,
  href: Href,
  otherHrefs?: Partial<Record<string, Href>>,
): NonNullable<Metadata["alternates"]> {
  const hrefFor = (l: string) => otherHrefs?.[l] ?? href;
  return {
    canonical: localizedPath(locale, hrefFor(locale)),
    languages: {
      el: localizedPath("el", hrefFor("el")),
      en: localizedPath("en", hrefFor("en")),
      "x-default": localizedPath("el", hrefFor("el")),
    },
  };
}
