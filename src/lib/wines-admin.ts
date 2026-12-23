import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  Timestamp,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { COLLECTIONS } from "@/lib/constants";
import { docToWine } from "@/lib/wines-server";
import { sortWines, staticWines } from "@/lib/wines";
import type { Wine } from "@/types/wine";

/** Admin-side wine CRUD (browser, signed-in owner; enforced by firestore.rules). */

const col = () => collection(db, COLLECTIONS.wines);

/** Firestore rejects `undefined`; JSON round-trip drops it and keeps null. */
const clean = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

/** All wines, drafts included. */
export async function getAllWinesAdmin(): Promise<Wine[]> {
  const snap = await getDocs(col());
  return sortWines(snap.docs.map((d) => docToWine(d.id, d.data())));
}

export async function getWineAdmin(id: string): Promise<Wine | null> {
  const snap = await getDoc(doc(db, COLLECTIONS.wines, id));
  return snap.exists() ? docToWine(snap.id, snap.data()) : null;
}

export async function wineExists(id: string): Promise<boolean> {
  return (await getDoc(doc(db, COLLECTIONS.wines, id))).exists();
}

/** Create or overwrite a wine. The doc id is the wine id. */
export async function saveWine(wine: Wine): Promise<void> {
  const { id, ...data } = wine;
  await setDoc(doc(db, COLLECTIONS.wines, id), {
    ...clean(data),
    updatedAt: Timestamp.now(),
  });
}

export async function setWinePublished(id: string, published: boolean): Promise<void> {
  const w = await getWineAdmin(id);
  if (w) await saveWine({ ...w, published });
}

export async function deleteWine(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.wines, id));
}

/**
 * One-time import of the bundled catalogue (src/data/wines.json) into
 * Firestore. Skips ids that already exist, so it never overwrites edits.
 * Returns how many wines were added.
 */
export async function importBundledWines(): Promise<number> {
  const existing = new Set((await getDocs(col())).docs.map((d) => d.id));
  const batch = writeBatch(db);
  let added = 0;
  for (const w of staticWines) {
    if (existing.has(w.id)) continue;
    const { id, ...data } = w;
    batch.set(doc(db, COLLECTIONS.wines, id), {
      ...clean(data),
      published: true,
      updatedAt: Timestamp.now(),
    });
    added++;
  }
  if (added) await batch.commit();
  return added;
}
