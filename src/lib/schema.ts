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

const abs = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path}`);

export function buildBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: abs(it.url),
    })),
  };
}

/** FAQPage: only render where the same Q&A is visible on the page. */
export function buildFaqSchema(faq: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

interface ProductInput {
  url: string;
  name: string;
  description: string;
  images: string[];
  varieties: string[];
  abv: number | null;
  appellation: string | null;
  bottles: number | null;
  locale: string;
}

/** Product for a wine. No `offers` until prices are public. */
export function buildWineProductSchema(p: ProductInput) {
  const props = [
    { "@type": "PropertyValue", name: p.locale === "el" ? "Ποικιλία" : "Grape variety", value: p.varieties.join(", ") },
    p.abv != null && { "@type": "PropertyValue", name: "ABV", value: `${p.abv}%`, unitText: "% vol" },
    p.appellation && { "@type": "PropertyValue", name: p.locale === "el" ? "Ονομασία" : "Appellation", value: p.appellation },
    p.bottles != null && { "@type": "PropertyValue", name: p.locale === "el" ? "Φιάλες" : "Bottles produced", value: p.bottles },
  ].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${abs(p.url)}#product`,
    url: abs(p.url),
    name: p.name,
    description: p.description,
    image: p.images.map(abs),
    category: "Wine",
    inLanguage: p.locale,
    brand: { "@type": "Brand", name: "Αργατία / Argatia" },
    manufacturer: { "@id": WINERY_ID },
    countryOfOrigin: { "@type": "Country", name: "GR" },
    additionalProperty: props,
  };
}

interface PersonInput {
  id: string;
  name: string;
  jobTitle: string;
  description: string;
  image?: string;
}

/** Person nodes for the team, linked to the winery. */
export function buildPeopleSchema(people: PersonInput[], aboutUrl: string) {
  return people.map((p) => ({
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${abs(aboutUrl)}#${p.id}`,
    name: p.name,
    jobTitle: p.jobTitle,
    description: p.description,
    image: p.image ? abs(p.image) : undefined,
    worksFor: { "@id": WINERY_ID },
  }));
}

interface PlaceInput {
  url: string;
  name: string;
  description: string;
  locality: string;
  /** [latitude, longitude]; null = unknown */
  coordinates: [number, number] | null;
  elevationM: number;
  image?: string;
}

/** Place node for one vineyard parcel, contained in the winery's area. */
export function buildVineyardPlaceSchema(p: PlaceInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Place",
    "@id": abs(p.url),
    url: abs(p.url),
    name: p.name,
    description: p.description,
    image: p.image ? abs(p.image) : undefined,
    address: {
      "@type": "PostalAddress",
      addressLocality: p.locality,
      addressRegion: "Imathia",
      addressCountry: "GR",
    },
    geo: p.coordinates
      ? {
          "@type": "GeoCoordinates",
          latitude: p.coordinates[0],
          longitude: p.coordinates[1],
          elevation: p.elevationM,
        }
      : undefined,
    containedInPlace: { "@id": WINERY_ID },
  };
}
