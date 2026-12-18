import { doc, getDoc, setDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { COLLECTIONS } from "@/lib/constants";
import type { HomeSettings } from "@/lib/hero";

const homeRef = () => doc(db, COLLECTIONS.settings, "home");

/** Public read of the Home settings (hero image). Null when never saved. */
export async function getHomeSettings(): Promise<HomeSettings | null> {
  const snap = await getDoc(homeRef());
  if (!snap.exists()) return null;
  const d = snap.data();
  return {
    heroImage: typeof d.heroImage === "string" ? d.heroImage : undefined,
    heroAlt_el: typeof d.heroAlt_el === "string" ? d.heroAlt_el : undefined,
    heroAlt_en: typeof d.heroAlt_en === "string" ? d.heroAlt_en : undefined,
  };
}

/** Owner only (enforced by firestore.rules). */
export async function saveHomeSettings(s: HomeSettings): Promise<void> {
  const clean = Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined && v !== ""));
  await setDoc(homeRef(), { ...clean, updatedAt: Timestamp.now() });
}
