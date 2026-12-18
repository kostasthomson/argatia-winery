import { defineRouting } from "next-intl/routing";

/**
 * Routing: Greek (el) is primary, English (en) secondary.
 * Wine URLs are localized: /el/krasia/[slug] and /en/wines/[slug].
 */
export const routing = defineRouting({
  locales: ["el", "en"],
  defaultLocale: "el",
  localePrefix: "always",
  pathnames: {
    "/": "/",
    "/about": "/about",
    "/vineyards": "/vineyards",
    "/news": "/news",
    "/news/[slug]": "/news/[slug]",
    "/awards": { el: "/diakriseis", en: "/awards" },
    "/privacy": { el: "/politiki-aporritou", en: "/privacy" },
    "/newsletter/[status]": { el: "/enimerotiko/[status]", en: "/newsletter/[status]" },
    "/contact": "/contact",
    "/visit": { el: "/episkepsi", en: "/visit" },
    "/wines": { el: "/krasia", en: "/wines" },
    "/wines/[slug]": { el: "/krasia/[slug]", en: "/wines/[slug]" },
    "/wines/[slug]/sheet": { el: "/krasia/[slug]/sheet", en: "/wines/[slug]/sheet" },
  },
});

export type Locale = (typeof routing.locales)[number];
