import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { localizedAlternates } from "@/lib/seo";
import PageHero from "@/components/ui/page-hero";
import NewsGrid from "@/components/news/news-grid";
import { loadInitialNews } from "@/lib/news-server";

export const revalidate = 3600;

interface AwardsPageProps {
	params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: AwardsPageProps): Promise<Metadata> {
	const { locale } = await params;
	const t = await getTranslations({ locale, namespace: "awards.meta" });
	return {
		title: t("title"),
		description: t("description"),
		alternates: localizedAlternates(locale, "/awards"),
	};
}

/** Awards listing: every news article in the "Βράβευση" (award) category. */
export default async function AwardsPage({ params }: AwardsPageProps) {
	const { locale } = await params;
	setRequestLocale(locale);
	const t = await getTranslations({ locale, namespace: "awards" });
	const initial = await loadInitialNews({ category: "award" });

	return (
		<>
			<PageHero
				src="/images/winery-hero.jpg"
				alt={t("heroAlt")}
				title={t("title")}
				subtitle={t("subtitle")}
			/>
			<section className="section" aria-label={t("title")}>
				<div className="container mx-auto px-6 max-w-[1200px]">
					<NewsGrid category="award" emptyText={t("empty")} initial={initial} />
					<p className="text-center mt-12">
						<Link href="/news" className="text-[var(--color-gold-ink)] underline underline-offset-4">
							{t("allNews")}
						</Link>
					</p>
				</div>
			</section>
		</>
	);
}
