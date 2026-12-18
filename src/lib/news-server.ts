import { NEWS_LIMITS, type NewsCategory } from "@/lib/constants";
import type { NewsItemClient } from "@/types/news";

export interface InitialNews {
  articles: NewsItemClient[];
  hasMore: boolean;
}

/**
 * Server-side news read, so articles are in the HTML that crawlers see.
 * Returns undefined on any failure or an empty list: the client component then
 * falls back to its normal /api/news fetch instead of caching an empty page.
 */
export async function loadInitialNews(options?: {
  limit?: number;
  category?: NewsCategory;
}): Promise<InitialNews | undefined> {
  try {
    const { getPublishedNews, toClientNewsItem } = await import("@/lib/news");
    const { items, hasMore } = await getPublishedNews({
      limit: options?.limit ?? NEWS_LIMITS.newsPageDefault,
      category: options?.category,
    });
    if (items.length === 0) return undefined;
    return { articles: items.map(toClientNewsItem), hasMore };
  } catch (error) {
    console.error("loadInitialNews failed:", error);
    return undefined;
  }
}

/** Home page: featured articles first, then the latest, three cards in total. */
export async function loadHomeNews(): Promise<NewsItemClient[] | undefined> {
  try {
    const { getPublishedNews, getFeaturedNews, toClientNewsItem } = await import("@/lib/news");
    const [featured, latest] = await Promise.all([
      getFeaturedNews(),
      getPublishedNews({ limit: 6 }),
    ]);
    const seen = new Set<string>();
    const articles = [...featured, ...latest.items]
      .filter((a) => !seen.has(a.id) && seen.add(a.id))
      .slice(0, 3)
      .map(toClientNewsItem);
    return articles.length ? articles : undefined;
  } catch (error) {
    console.error("loadHomeNews failed:", error);
    return undefined;
  }
}
