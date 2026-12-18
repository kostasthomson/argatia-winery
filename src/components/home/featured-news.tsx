import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { loadHomeNews } from "@/lib/news-server";
import NewsCard from "@/components/news/news-card";
import FeaturedNewsClient from "@/components/home/featured-news-client";

/**
 * Home news section. Articles are read on the server so they are in the HTML
 * (crawlers, no loading flash). If the read fails or is empty, the client
 * component fetches /api/news as before.
 */
export default async function FeaturedNews({ locale }: { locale: string }) {
  const articles = await loadHomeNews();
  if (!articles) return <FeaturedNewsClient />;
  const t = await getTranslations({ locale, namespace: "home.news" });

  return (
    <section id="news" className="section" aria-labelledby="news-heading">
      <div className="container mx-auto px-6 max-w-[1200px]">
        <h2 id="news-heading" className="section-title">{t("title")}</h2>
        <p className="section-subtitle">{t("subtitle")}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {articles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
        <div className="text-center mt-12 flex flex-wrap justify-center gap-3">
          <Link href="/news" className="btn btn-outline text-sm tracking-widest uppercase">
            {t("viewAll")}
          </Link>
          <Link href="/awards" className="btn btn-outline text-sm tracking-widest uppercase">
            {t("awards")}
          </Link>
        </div>
      </div>
    </section>
  );
}
