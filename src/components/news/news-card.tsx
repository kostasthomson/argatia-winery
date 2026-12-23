"use client";

import { useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { NewsItemClient } from "@/types/news";

interface NewsCardProps {
  article: NewsItemClient;
}

export default function NewsCard({ article }: NewsCardProps) {
  const locale = useLocale();
  const t = useTranslations("news.categories");
  // Remote image failed (e.g. Storage quota): show the winery photo instead of a blank box
  const [imgFailed, setImgFailed] = useState(false);

  const title =
    locale === "el"
      ? article.title_el
      : (article.title_en ?? article.title_el);
  const excerpt =
    locale === "el"
      ? (article.excerpt_el ?? "")
      : (article.excerpt_en ?? article.excerpt_el ?? "");
  const imageAlt =
    locale === "el"
      ? (article.imageAlt_el ?? title)
      : (article.imageAlt_en ?? article.imageAlt_el ?? title);

  const dateFormatted = new Date(article.date).toLocaleDateString(
    locale === "el" ? "el-GR" : "en-US",
    { timeZone: "Europe/Athens", year: "numeric", month: "long", day: "numeric" },
  );

  return (
    <article className="card overflow-hidden group">
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        {article.imageUrl && !imgFailed ? (
          <Image
            src={article.imageUrl}
            alt={imageAlt}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <Image
            src="/images/winery-hero.jpg"
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover"
          />
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tracking-wider uppercase text-[var(--color-gold-ink)]">
          {article.category !== "article" && (
          <span
            className={`px-2 py-0.5 border ${article.category === "award" ? "bg-[var(--color-wine-red)] border-[var(--color-wine-red)] text-white" : "border-[var(--color-gold-ink)]"}`}
          >
            {t(article.category)}
          </span>
          )}
          <time dateTime={article.date}>{dateFormatted}</time>
        </p>

        <h3
          className="text-xl font-normal mt-2 mb-3 text-[var(--color-dark)] line-clamp-2"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          {title}
        </h3>

        {excerpt && (
          <p className="text-sm text-[var(--color-text-muted)] font-normal line-clamp-3">
            {excerpt}
          </p>
        )}

        <Link
          href={{ pathname: "/news/[slug]", params: { slug: article.slug ?? article.id } }}
          className="inline-flex items-center gap-1 mt-2 min-h-10 text-sm tracking-wider text-[var(--color-gold-ink)] hover:text-[var(--color-gold-dark)] transition-colors"
        >
          {locale === "el" ? "Διαβάστε περισσότερα" : "Read more"}
          <span aria-hidden="true">&rarr;</span>
        </Link>
      </div>
    </article>
  );
}
