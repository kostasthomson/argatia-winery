/** An offer on the visit page (tour & tasting, groups…). Managed in /admin/experiences. */
export interface Experience {
  id: string;
  order: number;
  /** Missing = published (bundled fallback data). */
  published?: boolean;
  title_el: string;
  title_en: string;
  text_el: string;
  text_en: string;
  /** Button label; the button always leads to the booking form */
  cta_el: string;
  cta_en: string;
  /** e.g. "15 €"; null = not shown */
  price: string | null;
  duration_el: string | null;
  duration_en: string | null;
}
