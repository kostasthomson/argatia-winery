/** Brand color palette — matches the HTML design template */
export const COLORS = {
  gold: "#c69d53",
  goldDark: "#b8925a",
  goldLight: "rgba(198, 157, 83, 0.1)",
  dark: "#2c2c2c",
  background: "#f8f6f3",
  white: "#ffffff",
  wineRed: "#8b1538",
  wineRedDark: "#a91b47",
  textMuted: "#5a5a5a",
  goldInk: "#8a6a2f",
} as const;

/** Supported locale codes */
export const LOCALES = ["el", "en"] as const;
export type Locale = (typeof LOCALES)[number];

/** Default (primary) locale */
export const DEFAULT_LOCALE: Locale = "el";

/** Firestore collection names */
export const COLLECTIONS = {
  news: "news",
  /** Wine catalogue, managed in the admin panel. Public read of published docs, owner write. */
  wines: "wines",
  /** Admin-editable site settings (doc "home": hero image). Public read, owner write. */
  settings: "settings",
  /** Newsletter subscribers. Server-only (firebase-admin); denied to every client. */
  subscribers: "subscribers",
} as const;

/** News categories. Keys are stored in Firestore; labels live in messages (news.categories.*). */
export const NEWS_CATEGORIES = ["award", "harvest", "event", "article"] as const;
export type NewsCategory = (typeof NEWS_CATEGORIES)[number];
export const DEFAULT_NEWS_CATEGORY: NewsCategory = "article";

/** Firebase Storage paths */
export const STORAGE_PATHS = {
  newsImages: "news-images",
  wineImages: "wine-images",
} as const;

/** News display limits */
export const NEWS_LIMITS = {
  /** Max news items shown on the home page featured section */
  homePageFeatured: 5,
  /** Default number of news items per page on the news page */
  newsPageDefault: 9,
  /** Max items per page (API enforced) */
  maxPerPage: 50,
} as const;

/** Contact form inquiry types */
export const INQUIRY_TYPES = [
  "general",
  "tasting",
  "wholesale",
  "visit",
  "other",
] as const;

/** Rate limiting thresholds */
export const RATE_LIMITS = {
  contactFormPerHour: 5,
  authAttemptsPerWindow: 5,
} as const;

// Business facts (phones, address, hours, social URLs, geo) live in src/lib/site.ts.
