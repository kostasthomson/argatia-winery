import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { localizedAlternates, localizedPath } from "@/lib/seo";
import { SITE_URL, SITE, pick } from "@/lib/site";
import { localizeWine, wineSlug } from "@/lib/wines";
import { getWines } from "@/lib/content-server";
import PageHero from "@/components/ui/page-hero";
import WineCard from "@/components/wines/wine-card";

interface WinesPageProps {
	params: Promise<{ locale: string }>;
}

export async function generateMetadata({
	params,
}: WinesPageProps): Promise<Metadata> {
	const { locale } = await params;
	const t = await getTranslations({ locale, namespace: "wines.meta" });
	return {
		title: t("title"),
		description: t("description"),
		alternates: localizedAlternates(locale, "/wines"),
	};
}

/** Wines index: five labels, each card links to its own page. */
export const revalidate = 300;

export default async function WinesPage({ params }: WinesPageProps) {
	const { locale } = await params;
	setRequestLocale(locale);
	const wines = await getWines();
	const t = await getTranslations({ locale, namespace: "wines" });

	const listJsonLd = {
		"@context": "https://schema.org",
		"@type": "ItemList",
		name: `${pick(SITE.name, locale)}: ${t("title")}`,
		itemListElement: wines.map((wine, i) => ({
			"@type": "ListItem",
			position: i + 1,
			name: localizeWine(wine, locale).name,
			url: `${SITE_URL}${localizedPath(locale, { pathname: "/wines/[slug]", params: { slug: wineSlug(wine, locale) } })}`,
		})),
	};

	return (
		<>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(listJsonLd) }}
			/>
			<PageHero
				src="/images/hero-sunset.jpg"
				objectPosition="50% 62%"
				alt={t("heroAlt")}
				title={t("title")}
				subtitle={t("subtitle", { count: wines.length })}
			/>
			<section className="section" aria-label={t("title")}>
				<div className="container mx-auto px-6 max-w-[1200px]">
					<div className="wine-grid">
						{wines.map((wine) => (
							<WineCard key={wine.id} wine={wine} />
						))}
					</div>
				</div>
			</section>
		</>
	);
}
