import useSWR from "swr";
import type { NewsItemClient } from "@/types/news";
import type { ApiResponse } from "@/types/api";

// ── Public hooks (fetch via API routes) ────────────────────────────
// Keep this file free of Firebase imports: it is bundled on public pages,
// and the Firebase SDK (Auth + Firestore) adds ~130 kB and blocking JS.
// Admin hooks live in useAdminNews.ts.

const apiFetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const json: ApiResponse<NewsItemClient[]> = await res.json();
  if (!json.success) throw new Error("API returned error");
  return json;
};

const singleFetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const json: ApiResponse<NewsItemClient> = await res.json();
  if (!json.success) throw new Error("API returned error");
  return json.data;
};

/** Fetch published news for the public listing page. */
export function useNewsList(params?: {
  limit?: number;
  startAfter?: string;
  category?: string;
  /** Server-rendered first page: shown at once, then revalidated. */
  initial?: { articles: NewsItemClient[]; hasMore: boolean };
}) {
  const searchParams = new URLSearchParams();
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.startAfter) searchParams.set("startAfter", params.startAfter);
  if (params?.category) searchParams.set("category", params.category);
  const url = `/api/news?${searchParams.toString()}`;

  const initial = params?.initial;
  const { data, error, isLoading, mutate } = useSWR(url, apiFetcher, {
    dedupingInterval: 5000,
    fallbackData: initial
      ? {
          success: true as const,
          data: initial.articles,
          meta: { total: initial.articles.length, page: 1, perPage: initial.articles.length, hasMore: initial.hasMore },
        }
      : undefined,
  });

  return {
    articles: data?.data ?? [],
    meta: data?.meta,
    isLoading,
    error,
    mutate,
  };
}

/** Fetch featured news for the home page. */
export function useFeaturedNews() {
  const { data, error, isLoading } = useSWR(
    "/api/news?featured=true",
    apiFetcher,
    { dedupingInterval: 5000 },
  );

  return {
    articles: data?.data ?? [],
    isLoading,
    error,
  };
}

/** Fetch a single published article by ID (public). */
export function useNewsItem(id: string | null) {
  const { data, error, isLoading } = useSWR(
    id ? `/api/news/${id}` : null,
    singleFetcher,
    { dedupingInterval: 5000 },
  );

  return { article: data ?? null, isLoading, error };
}
