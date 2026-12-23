import { cache } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { COLLECTIONS } from "@/lib/constants";
import { sortWines, staticWines } from "@/lib/wines";
import type { Wine } from "@/types/wine";

/** Firestore doc → Wine, with safe defaults so a half-filled admin form never crashes a page. */
export function docToWine(id: string, data: Record<string, unknown>): Wine {
  const d = data as Partial<Wine>;
  return {
    abv: null,
    ageing_el: null,
    ageing_en: null,
    servingTemp: null,
    bottles: null,
    vintage: null,
    profile: null,
    vineyardIds: null,
    lifestyleImage: null,
    lifestyleAlt_el: null,
    lifestyleAlt_en: null,
    appellation: null,
    organic: true,
    varieties_el: [],
    varieties_en: [],
    pairingTags: [],
    faq: [],
    order: 99,
    imageAlt_el: "",
    imageAlt_en: "",
    answer_el: "",
    answer_en: "",
    blurb_el: "",
    blurb_en: "",
    pairing_el: "",
    pairing_en: "",
    typeLabel_el: "",
    typeLabel_en: "",
    type: "red",
    image: "",
    slug_el: id,
    slug_en: id,
    name_el: id,
    name_en: id,
    ...d,
    id,
  } as Wine;
}

/**
 * Published wines in display order, read from Firestore (managed in /admin/wines).
 * Falls back to the bundled catalogue when Firestore is empty or unreachable,
 * so the site never renders an empty wine list. Deduplicated per request.
 */
export const getWines = cache(async (): Promise<Wine[]> => {
  try {
    const snap = await getDocs(
      query(collection(db, COLLECTIONS.wines), where("published", "==", true)),
    );
    if (!snap.empty) {
      return sortWines(snap.docs.map((d) => docToWine(d.id, d.data())));
    }
  } catch (error) {
    console.error("getWines failed, using bundled catalogue:", error);
  }
  return staticWines;
});
