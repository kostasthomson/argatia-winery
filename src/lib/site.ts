/**
 * Single source of truth for every business fact on the site.
 * Footer, contact page, mobile menu, JSON-LD and sitemap all read from here.
 * Never hard-code a phone number, address, hour or social URL anywhere else.
 */

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://argatia.gr"
).replace(/\/$/, "");

export const SITE = {
  url: SITE_URL,
  /** Brand name used in <title> templates and og:site_name */
  brand: { el: "Αργατία Νάουσα", en: "Argatia Naoussa" },
  /** Trading name */
  name: { el: "Αργατία Οινοποιείο", en: "Argatia Winery" },
  /** Registered company */
  legalName: { el: "Γεωργιάδης–Σπινθηροπούλου Ο.Ε.", en: "Georgiadis–Spinthiropoulou O.E." },
  foundingYear: 2000,
  email: "kgargatia@gmail.com",
  phones: [
    { display: "23320 51080", tel: "+302332051080" },
    { display: "698 967 8957", tel: "+306989678957" },
  ],
  address: {
    street: { el: "Ροδοχώρι", en: "Rodochori" },
    locality: { el: "Νάουσα", en: "Naoussa" },
    region: { el: "Ημαθία", en: "Imathia" },
    postalCode: "59200",
    country: "GR",
  },
  geo: { latitude: 40.6892856, longitude: 22.0216 },
  /** Winery building elevation in metres (vineyards are 250–550 m) */
  elevationM: 480,
  /** Vineyard elevation range in metres, from src/data/vineyards.json */
  vineyardElevationM: { min: 250, max: 550 },
  /**
   * Opening hours. Mon–Fri are by appointment only, so they are NOT part of
   * the openingHoursSpecification in JSON-LD.
   */
  hours: {
    openDays: ["Saturday", "Sunday"] as const,
    opens: "11:00",
    closes: "17:00",
  },
  social: {
    facebook: "https://www.facebook.com/argatia.winery",
    // TODO(owner): two handles exist (@argatiawinery in the email text,
    // argatia_winery in the signature link). Set the real one here; it is
    // omitted from the footer and JSON-LD sameAs until then.
    instagram: null as string | null,
  },
} as const;

type Loc = "el" | "en";
export const pick = (v: { el: string; en: string }, locale: string) =>
  v[(locale === "el" ? "el" : "en") as Loc];

/** "Ροδοχώρι, 592 00 Νάουσα" style single-line address */
export function formatAddress(locale: string) {
  const a = SITE.address;
  const pc = `${a.postalCode.slice(0, 3)} ${a.postalCode.slice(3)}`;
  return `${pick(a.street, locale)}, ${pc} ${pick(a.locality, locale)}`;
}

export const mapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${SITE.geo.latitude},${SITE.geo.longitude}`;
