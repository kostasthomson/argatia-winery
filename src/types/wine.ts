/** Taste profile, 0–100 per axis. null until the winemaker provides values. */
export interface WineProfile {
  body: number;
  acidity: number;
  tannin: number;
  fruit: number;
}

export interface WineFaq {
  q_el: string;
  q_en: string;
  a_el: string;
  a_en: string;
}

/** A wine in the Argatia range. Unknown values are null (never invented). */
export interface Wine {
  /** Stable internal id, also used as the pairing-finder key */
  id: string;
  /** URL slugs: /el/krasia/[slug_el], /en/wines/[slug_en] */
  slug_el: string;
  slug_en: string;
  name_el: string;
  name_en: string;
  type: "red" | "white" | "rose" | "special";
  typeLabel_el: string;
  typeLabel_en: string;
  /** e.g. "ΠΟΠ Νάουσα"; null when the wine has no appellation */
  appellation: string | null;
  organic: boolean;
  varieties_el: string[];
  varieties_en: string[];
  /** One-line card text */
  blurb_el: string;
  blurb_en: string;
  /** Answer-first paragraph that opens the wine page (quoted by search/AI answers) */
  answer_el: string;
  answer_en: string;
  pairing_el: string;
  pairing_en: string;
  /** Keys matching home.pairing.tags.* in messages; drive the pairing finder */
  pairingTags: string[];
  /** Vineyard ids from vineyards.json; null = unconfirmed */
  vineyardIds: string[] | null;
  abv: number | null;
  ageing_el: string | null;
  ageing_en: string | null;
  /** e.g. "8–10" (°C) */
  servingTemp: string | null;
  /** Bottles produced (limited releases only) */
  bottles: number | null;
  vintage: string | null;
  profile: WineProfile | null;
  /** Transparent bottle shot in /public/images/wines/ */
  image: string;
  imageAlt_el: string;
  imageAlt_en: string;
  lifestyleImage: string | null;
  lifestyleAlt_el: string | null;
  lifestyleAlt_en: string | null;
  faq: WineFaq[];
  order: number;
  /** Managed in the admin panel. Missing = published (static fallback data). */
  published?: boolean;
}
