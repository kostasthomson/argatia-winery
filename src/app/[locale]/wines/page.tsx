import type { Metadata } from "next";
import { useTranslations, useLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { use } from "react";
import { localizedAlternates, localizedPath } from "@/lib/seo";
import { SITE_URL, SITE, pick } from "@/lib/site";
import { localizeWine, wines, wineSlug } from "@/lib/wines";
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
export default function WinesPage({ params }: WinesPageProps) {
	const { locale: paramLocale } = use(params);
	setRequestLocale(paramLocale);
	const locale = useLocale();
	const t = useTranslations("wines");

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
				src="/images/winery-hero.jpg"
				alt={t("heroAlt")}
				title={t("title")}
				subtitle={t("subtitle")}
			/>
			<section className="section" aria-labelledby="wines-collection-heading">
				<div className="container mx-auto px-6 max-w-[1200px]">
					<h2 id="wines-collection-heading" className="sr-only">
						{t("title")}
					</h2>
					<div className="grid gap-[18px] grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">
						{wines.map((wine) => (
							<WineCard key={wine.id} wine={wine} />
						))}
					</div>
				</div>
			</section>
		</>
	);
}
