import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { localizedAlternates } from "@/lib/seo";
import PageHero from "@/components/ui/page-hero";
import NewsGrid from "@/components/news/news-grid";

// Revalidate cached page every hour; ISR keeps content fresh without on-demand rebuilds.
export const revalidate = 3600;

interface NewsPageProps {
	params: Promise<{ locale: string }>;
}

export async function generateMetadata({
	params,
}: NewsPageProps): Promise<Metadata> {
	const { locale } = await params;
	const t = await getTranslations({ locale, namespace: "news.meta" });
	return {
		title: t("title"),
		description: t("description"),
		alternates: localizedAlternates(locale, "/news"),
	};
}

export default async function NewsPage({ params }: NewsPageProps) {
	const { locale } = await params;
	setRequestLocale(locale);
	const t = await getTranslations({ locale, namespace: "news" });

	return (
		<>
			<PageHero
				src="/images/winery-hero.jpg"
				alt={t("heroAlt")}
				title={t("title")} subtitle={t("subtitle")}
				objectPosition="center"
			/>

			{/* ══════════════════════════════════════════
          NEWS GRID
      ══════════════════════════════════════════ */}
			<section className="section" aria-labelledby="news-list-heading">
				<div className="container mx-auto px-6 max-w-[1200px]">
					<h2 id="news-list-heading" className="sr-only">
						{t("title")}
					</h2>
					<NewsGrid />
				</div>
			</section>
		</>
	);
}
