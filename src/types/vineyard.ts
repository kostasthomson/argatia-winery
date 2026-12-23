/** A vineyard location owned by Argatia */
export interface Vineyard {
  id: string;
  /** Display order */
  order: number;
  /** Missing = published (bundled fallback data). */
  published?: boolean;
  /** Vineyard name in Greek */
  name_el: string;
  /** Vineyard name in English */
  name_en: string;
  /** Village/region location in Greek */
  location_el: string;
  /** Village/region location in English */
  location_en: string;
  /** Elevation above sea level in meters */
  elevationM: number;
  /** Year the vineyard was established; null = unknown, not shown */
  established: number | null;
  /** Soil type description in Greek */
  soil_el: string;
  /** Soil type description in English */
  soil_en: string;
  /** Grape varieties planted, Greek names */
  varieties_el: string[];
  /** Grape varieties planted, English names */
  varieties_en: string[];
  /** Rootstock used */
  rootstock: string[];
  /** Full description in Greek */
  description_el: string;
  /** Full description in English */
  description_en: string;
  /** GPS coordinates [latitude, longitude]; null = left out of the structured data */
  coordinates: [number, number] | null;
  /** URL anchor on the vineyards page (#krasna, #lakka, #xerolakos) */
  anchor: string;
  /** Position and hit radius on the schematic SVG map (viewBox 620×700); null = not on the map */
  mapPoint: { x: number; y: number; r: number } | null;
  /**
   * Photo. null until the owner supplies one (TODO(owner): one photo per parcel).
   */
  photo: string | null;
}
