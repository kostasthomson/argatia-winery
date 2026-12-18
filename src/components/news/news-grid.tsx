"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useNewsList } from "@/hooks/useNews";
import NewsCard from "@/components/news/news-card";
import { NEWS_CATEGORIES, type NewsCategory } from "@/lib/constants";
import type { NewsItemClient } from "@/types/news";
import type { InitialNews } from "@/lib/news-server";

interface NewsGridProps {
  /** Fixed category (awards page). When omitted, filter chips are shown. */
  category?: NewsCategory;
  emptyText?: string;
  /** Server-rendered first page for the initial filter (no category chosen, or `category`). */
  initial?: InitialNews;
}

/** News list with category filter chips, or a fixed category (awards). */
export default function NewsGrid({ category, emptyText, initial }: NewsGridProps) {
  const t = useTranslations("news");
  const [selected, setSelected] = useState<NewsCategory | undefined>(category);

  return (
    <div>
      {!category && (
        <div role="group" aria-label={t("filter.label")} className="flex flex-wrap gap-2 mb-10 justify-center">
          <button type="button" className="chip" aria-pressed={!selected} onClick={() => setSelected(undefined)}>
            {t("filter.all")}
          </button>
          {NEWS_CATEGORIES.map((c) => (
            <button key={c} type="button" className="chip" aria-pressed={selected === c} onClick={() => setSelected(c)}>
              {t(`categories.${c}`)}
            </button>
          ))}
        </div>
      )}
      {/* key resets pagination when the category changes */}
      <NewsList key={selected ?? "all"} category={selected} initial={selected === category ? initial : undefined} emptyText={emptyText ?? (selected ? t("noNewsCategory") : undefined)} />
    </div>
  );
}

function NewsList({ category, emptyText, initial }: { category?: NewsCategory; emptyText?: string; initial?: InitialNews }) {
  const t = useTranslations("news");
  const [allArticles, setAllArticles] = useState<NewsItemClient[]>([]);
  const [cursor, setCursor] = useState<string | undefined>(undefined);
  const [hasMore, setHasMore] = useState(true);

  // Fetch the current page
  const { articles, meta, isLoading, error } = useNewsList({
    startAfter: cursor,
    category,
    initial: cursor ? undefined : initial,
  });

  // Merge into accumulated list when new data arrives
  const displayArticles = cursor ? allArticles : articles;
  const showHasMore = cursor ? hasMore : (meta?.hasMore ?? false);

  function handleLoadMore() {
    if (articles.length === 0) return;
    const lastDate = articles[articles.length - 1].date;
    setAllArticles((prev) =>
      cursor ? [...prev, ...articles] : [...articles],
    );
    setHasMore(meta?.hasMore ?? false);
    setCursor(lastDate);
  }

  // Loading state: skeleton cards
  if (isLoading && !cursor && !initial) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" aria-busy="true">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="card overflow-hidden" aria-hidden="true">
            <div className="h-48 bg-gradient-to-br from-[var(--color-background)] to-[var(--color-gold-light)] animate-pulse" />
            <div className="p-6 space-y-3">
              <div className="h-3 bg-gray-200 rounded animate-pulse w-1/3" />
              <div className="h-5 bg-gray-200 rounded animate-pulse w-4/5" />
              <div className="h-3 bg-gray-200 rounded animate-pulse w-full" />
              <div className="h-3 bg-gray-200 rounded animate-pulse w-3/4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="text-center py-16">
        <p className="text-[var(--color-text-muted)] mb-4">{t("noNews")}</p>
      </div>
    );
  }

  // Empty state
  if (displayArticles.length === 0) {
    return (
      <div className="text-center py-16 border border-dashed border-[var(--color-border)] rounded-2xl">
        <p className="text-4xl mb-4" aria-hidden="true">📰</p>
        <p className="text-lg font-normal text-[var(--color-text-muted)]">
          {emptyText ?? t("noNews")}
        </p>
      </div>
    );
  }

  return (
    <div aria-live="polite">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {displayArticles.map((article) => (
          <NewsCard key={article.id} article={article} />
        ))}
      </div>

      {showHasMore && (
        <div className="text-center mt-12">
          <button
            onClick={handleLoadMore}
            disabled={isLoading}
            className="btn btn-outline text-sm tracking-widest uppercase"
          >
            {isLoading ? t("loading") : t("loadMore")}
          </button>
        </div>
      )}
    </div>
  );
}
