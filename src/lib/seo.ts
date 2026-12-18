import type { Metadata } from "next";

/**
 * Canonical + hreflang alternates for a locale-prefixed path.
 * `path` is the locale-less path: "" for home, "/about", "/news/abc".
 * Includes x-default → Greek (the primary language).
 */
export function localizedAlternates(
  locale: string,
  path = "",
): NonNullable<Metadata["alternates"]> {
  return {
    canonical: `/${locale}${path}`,
    languages: {
      el: `/el${path}`,
      en: `/en${path}`,
      "x-default": `/el${path}`,
    },
  };
}
