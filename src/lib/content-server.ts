import { cache } from "react";
import { COLLECTIONS, CONTENT_FLAGS_DOC } from "@/lib/constants";
import { EXPERIENCES, TEAM, VINEYARDS, WINES, sortByOrder, type ContentType, type Managed } from "@/lib/content-docs";

const TIMEOUT_MS = 6000;
/** Last list each type read successfully in this server instance. */
const lastGood = new Map<string, Managed[]>();

/**
 * Published items in display order, read from Firestore.
 *
 * Until the owner first saves something in the admin panel, a collection is
 * empty and the bundled items (src/data/*.json) are shown. From then on the
 * flag in settings/content says Firestore is in charge, so unpublishing every
 * item really shows none. If Firestore cannot be read, the last good list (or
 * the bundled one) is used, so a page never fails because of it.
 */
async function load<T extends Managed>(type: ContentType<T>): Promise<T[]> {
  try {
    // Lazy: importing Firebase throws when its env vars are missing (CI builds)
    const { collection, doc, getDocFromServer, getDocsFromServer, query, where } = await import("firebase/firestore");
    const { db } = await import("@/lib/firebase");
    const read = async () => {
      const snap = await getDocsFromServer(query(collection(db, type.name), where("published", "==", true)));
      if (!snap.empty) return sortByOrder(snap.docs.map((d) => type.parse(d.id, d.data())));
      const flags = await getDocFromServer(doc(db, COLLECTIONS.settings, CONTENT_FLAGS_DOC));
      return flags.data()?.[type.name] === true ? [] : type.bundled;
    };
    const items = await Promise.race([
      read(),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), TIMEOUT_MS)),
    ]);
    lastGood.set(type.name, items);
    return items;
  } catch (error) {
    console.error(`Reading "${type.name}" failed, using the last known content:`, error);
    return (lastGood.get(type.name) as T[] | undefined) ?? type.bundled;
  }
}

// cache(): one read per request, however many components ask
export const getWines = cache(() => load(WINES));
export const getVineyards = cache(() => load(VINEYARDS));
export const getExperiences = cache(() => load(EXPERIENCES));
export const getTeam = cache(() => load(TEAM));
