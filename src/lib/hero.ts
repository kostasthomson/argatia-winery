/**
 * Home hero choices. Pure data (no Firebase): used by the public Home page and
 * the admin settings page. The stored setting is either "preset:<id>" or the
 * https URL of an image the owner uploaded.
 */
export interface HeroPreset {
  id: string;
  src: string;
  label_el: string;
  label_en: string;
  alt_el: string;
  alt_en: string;
}

export const HERO_PRESETS: HeroPreset[] = [
  {
    id: "sunset",
    src: "/images/hero-sunset.jpg",
    label_el: "Ηλιοβασίλεμα (προεπιλογή)",
    label_en: "Sunset (default)",
    alt_el: "Ηλιοβασίλεμα πάνω από τους αμπελώνες της Αργατίας",
    alt_en: "Sunset over the Argatia vineyards",
  },
  {
    id: "autumn",
    src: "/images/winery-hero.jpg",
    label_el: "Φθινόπωρο στον αμπελώνα",
    label_en: "Autumn in the vineyard",
    alt_el: "Το οινοποιείο Αργατία πίσω από τα φθινοπωρινά αμπέλια",
    alt_en: "Argatia winery behind the autumn vines",
  },
  {
    id: "summer",
    src: "/images/winery-house.jpg",
    label_el: "Καλοκαίρι, το οινοποιείο",
    label_en: "Summer, the winery",
    alt_el: "Το οινοποιείο Αργατία ανάμεσα στα αμπέλια, μια καλοκαιρινή μέρα",
    alt_en: "Argatia winery among the vines on a summer day",
  },
];

export const DEFAULT_HERO = HERO_PRESETS[0];

export interface HomeSettings {
  /** "preset:<id>" or an https URL (uploaded image) */
  heroImage?: string;
  heroAlt_el?: string;
  heroAlt_en?: string;
}

/** Resolve the stored setting to an image the Home page can render. */
export function resolveHero(settings: HomeSettings | null, locale: string): { src: string; alt: string } {
  const el = locale === "el";
  const value = settings?.heroImage ?? "";
  if (value.startsWith("https://")) {
    const alt = el ? settings?.heroAlt_el : (settings?.heroAlt_en ?? settings?.heroAlt_el);
    return { src: value, alt: alt || (el ? DEFAULT_HERO.alt_el : DEFAULT_HERO.alt_en) };
  }
  const preset = HERO_PRESETS.find((p) => `preset:${p.id}` === value) ?? DEFAULT_HERO;
  return { src: preset.src, alt: el ? preset.alt_el : preset.alt_en };
}
