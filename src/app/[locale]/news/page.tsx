import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { localizedAlternates } from "@/lib/seo";
import PageHero from "@/components/ui/page-hero";
import NewsGrid from "@/components/news/news-grid";
import { loadInitialNews } from "@/lib/news-server";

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
	const initial = await loadInitialNews();

	return (
		<>
			<PageHero
				src="/images/vineyard-aerial.jpg"
				alt={t("heroAlt")}
				title={t("title")} subtitle={t("subtitle")}
				objectPosition="50% 35%"
			/>

			{/* ══════════════════════════════════════════
          NEWS GRID
      ══════════════════════════════════════════ */}
			<section className="section" aria-label={t("title")}>
				<div className="container mx-auto px-6 max-w-[1200px]">
					<NewsGrid initial={initial} />
				</div>
			</section>
		</>
	);
}
