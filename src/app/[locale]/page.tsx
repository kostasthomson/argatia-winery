import { useTranslations, useLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { use } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { localizeWine, wines } from "@/lib/wines";
import WineCard from "@/components/wines/wine-card";
import PairingFinder from "@/components/home/pairing-finder";
import QuickFacts from "@/components/home/quick-facts";
import { SITE } from "@/lib/site";
import { localizedAlternates } from "@/lib/seo";
import FeaturedNews from "@/components/home/featured-news";

/** Pairing chips, in display order; labels in messages finder.tags.* */
const PAIRING_TAGS = ["game", "grill", "stew", "cheese-pie", "fish", "poultry", "pasta-red", "summer"];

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
		alternates: localizedAlternates(locale, "/"),
	};
}

export default function HomePage({ params }: HomePageProps) {
	const { locale: paramLocale } = use(params);
	setRequestLocale(paramLocale);
	const locale = useLocale();
	const hero = useTranslations("home.hero");
	const about = useTranslations("home.about");
	const winesT = useTranslations("home.wines");
	const vineyardsT = useTranslations("home.vineyards");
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

			<QuickFacts />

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

					<div className="grid gap-[18px] mt-4 grid-cols-[repeat(auto-fit,minmax(180px,1fr))]">
						{wines.map((wine) => (
							<WineCard key={wine.id} wine={wine} />
						))}
					</div>

					<PairingFinder
						wines={wines.map((w) => ({ id: w.id, name: localizeWine(w, locale).name, tags: w.pairingTags }))}
						tags={PAIRING_TAGS}
					/>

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
