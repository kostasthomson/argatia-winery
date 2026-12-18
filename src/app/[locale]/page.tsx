import { useTranslations, useLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import winesData from "@/data/wines.json";
import { SITE } from "@/lib/site";
import { localizedAlternates } from "@/lib/seo";
import FeaturedNews from "@/components/home/featured-news";

interface HomePageProps {
	params: Promise<{ locale: string }>;
}

export async function generateMetadata({
	params,
}: HomePageProps): Promise<Metadata> {
	const { locale } = await params;
	const t = await getTranslations({ locale, namespace: "meta" });

	return {
		// `absolute` skips the "%s | brand" template: the home title already names the brand.
		title: { absolute: t("homeTitle") },
		description: t("siteDescription"),
		alternates: localizedAlternates(locale),
	};
}

export default function HomePage() {
	const locale = useLocale();
	const hero = useTranslations("home.hero");
	const about = useTranslations("home.about");
	const winesT = useTranslations("home.wines");
	const vineyardsT = useTranslations("home.vineyards");
	const winesDetail = useTranslations("wines");
	const nav = useTranslations("nav");
	const home = useTranslations("home");

	return (
		<>
			{/* ══════════════════════════════════════════
          HERO
          next/image (priority = the page's LCP image), sunset photo from the owner.
          Negative margin pulls it under the fixed header.
      ══════════════════════════════════════════ */}
			<section
				id="home"
				data-hero
				className="relative flex items-end min-h-[600px] h-[88svh] md:h-screen text-white -mt-20 md:-mt-24"
			>
				<Image
					src="/images/hero-sunset.jpg"
					alt={hero("imageAlt")}
					fill
					priority
					sizes="100vw"
					quality={72}
					className="object-cover object-[35%_50%] md:object-center"
				/>
				<div
					className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/75"
					aria-hidden="true"
				/>
				<div className="relative w-full mx-auto px-6 max-w-[1160px] pb-16 md:pb-20 animate-fadeInUp">
					<p className="eyebrow-light text-sm tracking-[0.08em] font-medium mb-3">
						{hero("eyebrow", { elevation: SITE.elevationM })}
					</p>
					<h1 className="text-5xl md:text-8xl tracking-wide text-white [text-shadow:0_2px_24px_rgba(0,0,0,0.35)]">
						{hero("title")}
					</h1>
					<p className="text-lg md:text-xl max-w-xl mt-4 mb-8 text-white [text-shadow:0_1px_12px_rgba(0,0,0,0.45)]">
						{hero("subtitle")}
					</p>
					<div className="flex flex-wrap gap-3">
						<Link
							href="/wines"
							className="btn btn-gold text-sm tracking-widest uppercase font-medium"
						>
							{hero("cta")}
						</Link>
						<Link
							href="/contact"
							className="btn btn-primary !border-white text-sm tracking-widest uppercase font-medium hover:!bg-white hover:!text-[var(--color-dark)]"
						>
							{hero("ctaVisit")}
						</Link>
					</div>
				</div>
			</section>

			{/* ══════════════════════════════════════════
          WELCOME
          Owner's new welcome text: large, dark, on a plain background.
      ══════════════════════════════════════════ */}
			<section className="py-16 md:py-20" aria-label={nav("about")}>
				<div className="mx-auto px-6 max-w-[900px]">
					<p
						className="text-center text-[clamp(1.375rem,2.4vw,1.8rem)] leading-[1.5] text-[#2c2622]"
						style={{ fontFamily: "var(--font-serif)" }}
					>
						{home("welcome")}
					</p>
				</div>
			</section>

			{/* ══════════════════════════════════════════
          STORY SNAPSHOT
      ══════════════════════════════════════════ */}
			<section id="about" className="section-alt" aria-labelledby="about-heading">
				<div className="container mx-auto px-6 max-w-[1200px]">
					<div className="max-w-3xl mx-auto text-center fade-in">
						<p className="text-sm tracking-[0.12em] uppercase text-[var(--color-gold-ink)] font-medium mb-3">
							{home("about.title")}
						</p>
						<h2
							id="about-heading"
							className="text-3xl md:text-4xl mb-6"
						>
							{about("subtitle")}
						</h2>
						<p className="text-[var(--color-dark)] leading-relaxed text-lg mb-8">
							{about("body")}
						</p>
						<Link
							href="/about"
							className="btn btn-outline text-sm tracking-widest uppercase font-medium"
						>
							{about("learnMore")}
						</Link>
					</div>
				</div>
			</section>

			{/* ══════════════════════════════════════════
          WINES PREVIEW
      ══════════════════════════════════════════ */}
			<section id="wines" className="section" aria-labelledby="wines-heading">
				<div className="container mx-auto px-6 max-w-[1200px]">
					<h2 id="wines-heading" className="section-title">
						{winesT("title")}
					</h2>
					<p className="section-subtitle">{winesT("subtitle")}</p>

					<div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-4">
						{winesData.map((wine) => {
							const nameKey = wine.id as "red" | "white" | "nevma";
							const name = locale === "el" ? wine.name_el : wine.name_en;
							return (
								<article
									key={wine.id}
									className="card text-center group fade-in"
								>
									<div className="relative h-56 bg-gradient-to-b from-[var(--color-background)] to-white overflow-hidden flex items-center justify-center">
										<Image
											src={wine.image}
											alt={winesDetail("bottleAlt", { name })}
											width={120}
											height={200}
											sizes="120px"
											className="h-44 w-auto object-contain transition-transform duration-500 group-hover:scale-105"
											loading="lazy"
										/>
									</div>
									<div className="p-6">
										<p className="text-xs tracking-widest uppercase text-[var(--color-gold-ink)] mb-2 font-medium">
											{winesDetail(`${nameKey}.type`)}
										</p>
										<h3 className="text-xl mb-3">
											{winesDetail(`${nameKey}.name`)}
										</h3>
										<p className="text-sm text-[var(--color-text-muted)] leading-relaxed line-clamp-3">
											{winesDetail(`${nameKey}.description`)}
										</p>
									</div>
								</article>
							);
						})}
					</div>

					<div className="text-center mt-12">
						<Link
							href="/wines"
							className="btn btn-gold text-sm tracking-widest uppercase font-medium"
						>
							{winesT("viewAll")}
						</Link>
					</div>
				</div>
			</section>

			{/* ══════════════════════════════════════════
          FEATURED NEWS
      ══════════════════════════════════════════ */}
			<FeaturedNews />

			{/* ══════════════════════════════════════════
          VINEYARD BANNER
          Static next/image (the old background-attachment: fixed janked on iOS).
          States the real altitudes: winery 480 m, vineyards 250–550 m.
      ══════════════════════════════════════════ */}
			<section
				className="relative py-32 text-center text-white overflow-hidden"
				aria-labelledby="vineyard-banner-heading"
			>
				<Image
					src="/images/vineyard-aerial.jpg"
					alt={vineyardsT("imageAlt")}
					fill
					sizes="100vw"
					quality={72}
					className="object-cover object-center"
				/>
				<div className="absolute inset-0 bg-black/55" aria-hidden="true" />
				<div className="relative container mx-auto px-6 max-w-2xl fade-in">
					<p className="eyebrow-light text-sm tracking-[0.1em] font-medium mb-4">
						{vineyardsT("eyebrow", {
							min: SITE.vineyardElevationM.min,
							max: SITE.vineyardElevationM.max,
						})}
					</p>
					<h2
						id="vineyard-banner-heading"
						className="text-3xl md:text-5xl tracking-wide mb-6 text-white"
					>
						{nav("vineyards")}
					</h2>
					<div
						className="w-16 h-px bg-[var(--color-gold)] mx-auto mb-8"
						aria-hidden="true"
					/>
					<Link
						href="/vineyards"
						className="btn btn-primary !border-white text-sm tracking-widest uppercase font-medium hover:!bg-white hover:!text-[var(--color-dark)]"
					>
						{vineyardsT("cta")} →
					</Link>
				</div>
			</section>
		</>
	);
}
