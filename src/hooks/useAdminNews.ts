import useSWR from "swr";
import { getAllNews, getNewsItemById, toClientNewsItem } from "@/lib/news";

// ── Admin hooks (fetch directly from Firestore) ────────────────────

/** Fetch ALL news (including drafts) for the admin panel. */
export function useAdminNewsList() {
  const { data, error, isLoading, mutate } = useSWR(
    "admin-news",
    async () => {
      const items = await getAllNews();
      return items.map(toClientNewsItem);
    },
    { revalidateOnFocus: false },
  );

  return {
    articles: data ?? [],
    isLoading,
    error,
    mutate,
  };
}

/** Fetch a single news article (including drafts) for the admin editor. */
export function useAdminNewsItem(id: string | null) {
  const { data, error, isLoading, mutate } = useSWR(
    id ? ["admin-news", id] : null,
    async () => {
      if (!id) return null;
      const item = await getNewsItemById(id);
      return item ? toClientNewsItem(item) : null;
    },
    { revalidateOnFocus: false },
  );

  return { article: data ?? null, isLoading, error, mutate };
}
