/** A person on the winery page. Managed in /admin/team. */
export interface TeamMember {
  id: string;
  order: number;
  /** Missing = published (bundled fallback data). */
  published?: boolean;
  name_el: string;
  name_en: string;
  role_el: string;
  role_en: string;
  bio_el: string;
  bio_en: string;
  photo: string | null;
  photoAlt_el: string;
  photoAlt_en: string;
}
