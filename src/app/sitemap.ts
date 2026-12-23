import type { MetadataRoute } from "next";
import { SITE_URL as BASE_URL } from "@/lib/site";
import { localizedPath } from "@/lib/seo";
import { wineSlug } from "@/lib/wines";
import { getWines } from "@/lib/content-server";

/** Static pages change only with a deploy, so their lastModified is the build time. */
const BUILD_TIME = new Date();
const LOCALES = ["el", "en"] as const;

const STATIC_ROUTES = [
  { href: "/", priority: 1.0, changeFrequency: "weekly" as const },
  { href: "/about", priority: 0.8, changeFrequency: "monthly" as const },
  { href: "/vineyards", priority: 0.8, changeFrequency: "monthly" as const },
  { href: "/wines", priority: 0.9, changeFrequency: "monthly" as const },
  { href: "/visit", priority: 0.8, changeFrequency: "monthly" as const },
  { href: "/news", priority: 0.8, changeFrequency: "daily" as const },
  { href: "/awards", priority: 0.6, changeFrequency: "monthly" as const },
  { href: "/privacy", priority: 0.2, changeFrequency: "yearly" as const },
  { href: "/contact", priority: 0.6, changeFrequency: "yearly" as const },
] as const;

const abs = (path: string) => `${BASE_URL}${path}`;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];

  // Static pages: both locales, localized paths (/el/krasia, /en/wines)
  for (const locale of LOCALES) {
    for (const route of STATIC_ROUTES) {
      entries.push({
        url: abs(localizedPath(locale, route.href)),
        lastModified: BUILD_TIME,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates: {
          languages: {
            el: abs(localizedPath("el", route.href)),
            en: abs(localizedPath("en", route.href)),
            "x-default": abs(localizedPath("el", route.href)),
          },
        },
      });
    }
  }

  // Wine pages (the slug differs per language)
  const wineHref = (l: string, slug: string) =>
    ({ pathname: "/wines/[slug]", params: { slug } }) as const;
  for (const wine of await getWines()) {
    for (const locale of LOCALES) {
      entries.push({
        url: abs(localizedPath(locale, wineHref(locale, wineSlug(wine, locale)))),
        lastModified: BUILD_TIME,
        changeFrequency: "monthly",
        priority: 0.8,
        alternates: {
          languages: {
            el: abs(localizedPath("el", wineHref("el", wine.slug_el))),
            en: abs(localizedPath("en", wineHref("en", wine.slug_en))),
            "x-default": abs(localizedPath("el", wineHref("el", wine.slug_el))),
          },
        },
      });
    }
  }

  // Dynamic news articles
  try {
    const res = await fetch(`${BASE_URL}/api/news?limit=100`, {
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const json = await res.json();
      const articles: Array<{ id: string; slug?: string; date: string; updatedAt?: string }> =
        json?.data ?? [];

      for (const article of articles) {
        const key = article.slug ?? article.id;
        for (const locale of LOCALES) {
          entries.push({
            url: abs(`/${locale}/news/${key}`),
            lastModified: new Date(article.updatedAt ?? article.date),
            changeFrequency: "weekly",
            priority: 0.7,
            alternates: {
              languages: {
                el: abs(`/el/news/${key}`),
                en: abs(`/en/news/${key}`),
                "x-default": abs(`/el/news/${key}`),
              },
            },
          });
        }
      }
    }
  } catch {
    // Firebase not configured in this environment — skip dynamic news entries
  }

  return entries;
}
