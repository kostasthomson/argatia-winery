import { SITE, SITE_URL, pick } from "@/lib/site";

/** Fragment id other schema (Product, Place, Person) can reference. */
export const WINERY_ID = "https://argatia.gr/#winery";

/**
 * The one Winery JSON-LD object. Rendered once, in the locale layout.
 * All facts come from src/lib/site.ts.
 */
export function buildWinerySchema(locale: string, description: string) {
  const sameAs = [SITE.social.facebook, SITE.social.instagram].filter(
    (u): u is string => Boolean(u),
  );

  return {
    "@context": "https://schema.org",
    "@type": "Winery",
    "@id": WINERY_ID,
    name: pick(SITE.name, locale),
    alternateName: [SITE.name.el, SITE.name.en],
    legalName: SITE.legalName.el,
    url: SITE_URL,
    logo: `${SITE_URL}/images/brand/logo-gold.png`,
    image: `${SITE_URL}/images/hero-sunset.jpg`,
    description,
    foundingDate: String(SITE.foundingYear),
    telephone: SITE.phones[0].tel,
    email: SITE.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.address.street.el,
      addressLocality: SITE.address.locality.el,
      addressRegion: SITE.address.region.el,
      postalCode: SITE.address.postalCode,
      addressCountry: SITE.address.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: SITE.geo.latitude,
      longitude: SITE.geo.longitude,
    },
    // Mon–Fri are by appointment only, so only the weekend is listed.
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [...SITE.hours.openDays],
        opens: SITE.hours.opens,
        closes: SITE.hours.closes,
      },
    ],
    contactPoint: SITE.phones.map((p) => ({
      "@type": "ContactPoint",
      telephone: p.tel,
      email: SITE.email,
      contactType: "customer service",
      availableLanguage: ["el", "en"],
    })),
    sameAs,
  };
}
