import { collection, doc, getDoc, getDocs, Timestamp, writeBatch, type WriteBatch } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { COLLECTIONS, CONTENT_FLAGS_DOC } from "@/lib/constants";
import { EXPERIENCES, TEAM, VINEYARDS, WINES, sortByOrder, type ContentType, type Managed } from "@/lib/content-docs";

/**
 * Admin-side CRUD for managed content (browser, signed-in owner; enforced by
 * firestore.rules). One implementation for wines, vineyards, experiences, team.
 */
export interface Crud<T extends Managed> {
  name: string;
  /** All items, drafts included. Bundled items until the first save. */
  list(): Promise<T[]>;
  save(item: T): Promise<void>;
  setPublished(id: string, published: boolean): Promise<void>;
  /** Persist the display order given by the list of ids. */
  reorder(ids: string[]): Promise<void>;
  remove(id: string): Promise<void>;
}

/** Firestore rejects `undefined`; the JSON round trip drops it and keeps null. */
function toDoc<T extends Managed>({ id: _id, ...data }: T) {
  void _id;
  return { ...JSON.parse(JSON.stringify(data)), published: data.published !== false, updatedAt: Timestamp.now() };
}

function createCrud<T extends Managed>(type: ContentType<T>): Crud<T> {
  const ref = (id: string) => doc(db, type.name, id);
  const flagsRef = () => doc(db, COLLECTIONS.settings, CONTENT_FLAGS_DOC);

  async function state(): Promise<{ items: T[]; managed: boolean }> {
    const [snap, flags] = await Promise.all([getDocs(collection(db, type.name)), getDoc(flagsRef())]);
    const managed = !snap.empty || flags.data()?.[type.name] === true;
    return {
      managed,
      items: managed ? sortByOrder(snap.docs.map((d) => type.parse(d.id, d.data()))) : type.bundled,
    };
  }

  /**
   * Every write goes through here. The first one also copies the bundled items
   * to Firestore in the same batch: otherwise saving one wine would make the
   * site show only that wine.
   */
  async function write(change: (batch: WriteBatch) => void) {
    const { managed } = await state();
    const batch = writeBatch(db);
    if (!managed) type.bundled.forEach((item) => batch.set(ref(item.id), toDoc(item)));
    batch.set(flagsRef(), { [type.name]: true }, { merge: true });
    change(batch);
    await batch.commit();
  }

  return {
    name: type.name,
    list: async () => (await state()).items,
    save: (item) => write((b) => b.set(ref(item.id), toDoc(item))),
    setPublished: (id, published) => write((b) => b.update(ref(id), { published, updatedAt: Timestamp.now() })),
    reorder: (ids) => write((b) => ids.forEach((id, i) => b.update(ref(id), { order: i + 1 }))),
    remove: (id) => write((b) => b.delete(ref(id))),
  };
}

export const wineCrud = createCrud(WINES);
export const vineyardCrud = createCrud(VINEYARDS);
export const experienceCrud = createCrud(EXPERIENCES);
export const teamCrud = createCrud(TEAM);

/**
 * Ask the site to rebuild its cached pages, so a change is visible at once.
 * Returns false when that fails; pages then refresh by themselves on their
 * normal schedule, so callers only need to adjust the message.
 */
export async function refreshSite(): Promise<boolean> {
  try {
    const token = await auth.currentUser?.getIdToken();
    if (!token) return false;
    const res = await fetch("/api/admin/revalidate", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
    return res.ok;
  } catch {
    return false;
  }
}
