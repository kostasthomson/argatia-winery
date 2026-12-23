import { doc, getDoc, setDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { COLLECTIONS } from "@/lib/constants";
import { deleteNewsItem, getAllNews, toClientNewsItem, updateNewsItem } from "@/lib/news";
import { deleteNewsImage } from "@/lib/storage";
import { validateNewsInput } from "@/lib/validation";
import type { Crud } from "@/lib/content-admin";
import type { NewsItemClient } from "@/types/news";

/** Articles are ordered by date, so `order` is always 0. */
export type NewsEntry = NewsItemClient & { order: number };

export const setFeatured = (id: string, featured: boolean) => updateNewsItem(id, { featured });

/** Articles with the same interface as the other content types. */
export const newsCrud: Crud<NewsEntry> = {
  name: COLLECTIONS.news,
  list: async () => (await getAllNews()).map((n) => ({ ...toClientNewsItem(n), order: 0 })),

  async save(item) {
    const checked = validateNewsInput(item as unknown as Record<string, unknown>);
    if (!checked.valid) throw new Error(`Invalid article: ${Object.keys(checked.errors).join(", ")}`);
    const ref = doc(db, COLLECTIONS.news, item.id);
    const oldImage = (await getDoc(ref)).data()?.imageUrl as string | undefined;
    // The whole document is replaced, so a cleared field really disappears
    await setDoc(ref, {
      ...Object.fromEntries(Object.entries(checked.data).filter(([, v]) => v !== undefined)),
      date: Timestamp.fromDate(new Date(item.date)),
      updatedAt: Timestamp.now(),
    });
    if (oldImage && oldImage !== item.imageUrl) await deleteNewsImage(oldImage);
  },

  setPublished: (id, published) => updateNewsItem(id, { published }),
  reorder: async () => {},

  async remove(id) {
    const image = (await getDoc(doc(db, COLLECTIONS.news, id))).data()?.imageUrl as string | undefined;
    await deleteNewsItem(id);
    if (image) await deleteNewsImage(image);
  },
};
