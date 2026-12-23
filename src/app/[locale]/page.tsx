import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { localizeWine } from "@/lib/wines";
import { getVineyards, getWines } from "@/lib/content-server";
import { VINEYARDS, pickText } from "@/lib/content-docs";
import HomeHeroImage from "@/components/home/hero-image";
import WineCard from "@/components/wines/wine-card";
import PairingFinder from "@/components/home/pairing-finder";
import Footnote from "@/components/home/footnote";
import QuickFacts from "@/components/home/quick-facts";
import { SITE, mapsDirectionsUrl, formatAddress } from "@/lib/site";
import { buildFaqSchema } from "@/lib/schema";
import { localizedAlternates } from "@/lib/seo";
import FeaturedNews from "@/components/home/featured-news";

/** Pairing chips, in display order; labels in messages finder.tags.* */
const PAIRING_TAGS = ["game", "grill", "stew", "cheese-pie", "fish", "poultry", "pasta-red", "summer"];

// Hero photo comes from Firestore settings: refresh every 5 minutes
export const revalidate = 300;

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

export default async function HomePage({ params }: HomePageProps) {
	const { locale } = await params;
	setRequestLocale(locale);
	const [wines, vineyards] = await Promise.all([getWines(), getVineyards()]);
	const hero = await getTranslations({ locale, namespace: "home.hero" });
	const about = await getTranslations({ locale, namespace: "home.about" });
	const winesT = await getTranslations({ locale, namespace: "home.wines" });
	const vineyardsT = await getTranslations({ locale, namespace: "home.vineyards" });
	const nav = await getTranslations({ locale, namespace: "nav" });
	const home = await getTranslations({ locale, namespace: "home" });
	const story = await getTranslations({ locale, namespace: "home.story" });
	const terroir = await getTranslations({ locale, namespace: "home.terroir" });
	const visit = await getTranslations({ locale, namespace: "home.visit" });
	const faqT = await getTranslations({ locale, namespace: "home.faq" });
	const footer = await getTranslations({ locale, namespace: "footer" });
	const actionBar = await getTranslations({ locale, namespace: "actionBar" });
	const visitPage = await getTranslations({ locale, namespace: "visit.hero" });

	const elevations = [
		...vineyards.map((v) => ({
			id: v.id,
			name: pickText(locale, v.name_el, v.name_en),
			m: v.elevationM,
			winery: false,
		})),
		{ id: "winery", name: terroir("winery"), m: SITE.elevationM, winery: true },
	].sort((x, y) => x.m - y.m);
	// The band's sentence names the three original parcels, so it only fits that set
	const originalParcels =
		vineyards.length === VINEYARDS.bundled.length &&
		VINEYARDS.bundled.every((b) => vineyards.some((v) => v.id === b.id));
	const heights = vineyards.map((v) => v.elevationM);
	const maxElev = Math.max(...elevations.map((e) => e.m));
	const faqItems = [1, 2, 3].map((n) => ({
		q: faqT(`q${n}`),
		a:
			n === 1
				? faqT("a1", {
						opens: SITE.hours.opens,
						closes: SITE.hours.closes,
						phone1: SITE.phones[0].display,
						phone2: SITE.phones[1].display,
					})
				: faqT(`a${n}`),
	}));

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
				<HomeHeroImage locale={locale} />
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
					<p className="text-lg md:text-xl max-w-xl mt-4 mb-8 text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.6),0_2px_20px_rgba(0,0,0,0.7)]">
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
						className="text-left sm:text-center text-[clamp(1.375rem,2.4vw,1.8rem)] leading-[1.5] text-[#2c2622]"
						style={{ fontFamily: "var(--font-serif)" }}
					>
						{home("welcome")}
					</p>
				</div>
			</section>

			<QuickFacts
				locale={locale}
				vineyards={vineyards.map((v) => ({ name: pickText(locale, v.name_el, v.name_en), elevationM: v.elevationM }))}
			/>

			{/* ══════════════════════════════════════════
          STORY SNAPSHOT
          Founders photo + story; "Αργατία" is a footnote with the owner's definition.
      ══════════════════════════════════════════ */}
			<section id="about" className="section-alt" aria-labelledby="about-heading">
				<div className="container mx-auto px-6 max-w-[1200px]">
					<div className="grid gap-10 md:gap-14 md:grid-cols-[5fr_7fr] items-center fade-in">
						<Image
							src="/images/founders.jpg"
							alt={story("imageAlt")}
							width={800}
							height={1000}
							sizes="(max-width: 768px) 100vw, 40vw"
							className="w-full aspect-[4/5] object-cover max-h-[560px]"
						/>
						<div>
							<p className="text-sm tracking-[0.12em] uppercase text-[var(--color-gold-ink)] font-medium mb-3">
								{home("about.title")}
							</p>
							<h2 id="about-heading" className="text-3xl md:text-4xl mb-6">
								{about("subtitle")}
							</h2>
							<p className="text-[var(--color-dark)] leading-relaxed text-lg mb-4">
								{story.rich("p1", {
									term: (chunks) => (
										<Footnote label={chunks} title={story("defTitle")} text={story("def")} />
									),
								})}
							</p>
							<p className="text-[var(--color-dark)] leading-relaxed text-lg mb-8">{story("p2")}</p>
							<Link
								href="/about"
								className="btn btn-outline text-sm tracking-widest uppercase font-medium"
							>
								{about("learnMore")}
							</Link>
						</div>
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
					<p className="section-subtitle">{winesT("subtitle", { count: wines.length })}</p>

					<div className="wine-grid mt-4">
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
			<FeaturedNews locale={locale} />

			{/* ══════════════════════════════════════════
          TERROIR: photo beside a solid panel (no text over the photo)
          Altitudes come from the vineyards (admin panel) and SITE.
      ══════════════════════════════════════════ */}
			{vineyards.length > 0 && (
			<section className="grid md:grid-cols-[5fr_7fr] min-h-[420px]" aria-labelledby="vineyard-banner-heading">
				<div className="relative min-h-[280px] md:min-h-full">
					<Image
						src="/images/vineyard-aerial.jpg"
						alt={vineyardsT("imageAlt")}
						fill
						sizes="(max-width: 768px) 100vw, 42vw"
						quality={72}
						className="object-cover"
					/>
				</div>
				<div className="bg-[#efe8dc] px-6 py-12 md:px-12 md:py-14">
					<p className="text-sm tracking-[0.1em] uppercase font-medium mb-3 text-[#7d5f28]">
						{vineyardsT("eyebrow", { min: Math.min(...heights), max: Math.max(...heights) })}
					</p>
					<h2 id="vineyard-banner-heading" className="text-3xl md:text-4xl mb-4">
						{terroir("title", { count: vineyards.length })}
					</h2>
					{originalParcels && <p className="text-[#3a3530] leading-relaxed">{terroir("text")}</p>}
					<ul className="elev my-6" aria-label={terroir("elevLabel")}>
						{elevations.map((e) => (
							<li key={e.id}>
								<span>{e.name}</span>
								<s className={e.winery ? "w" : undefined} style={{ width: `${Math.round((e.m / maxElev) * 100)}%` }} aria-hidden="true" />
								<span>{terroir("metres", { value: e.m })}</span>
							</li>
						))}
					</ul>
					<Link href="/vineyards" className="btn btn-outline text-sm tracking-widest uppercase font-medium">
						{terroir("cta")} →
					</Link>
				</div>
			</section>
			)}

			{/* ══════════════════════════════════════════
          VISIT BAND: hours, phones, booking (all from site.ts)
      ══════════════════════════════════════════ */}
			<section className="bg-[var(--color-dark)] text-[#efe7da] py-14" aria-labelledby="visit-band-heading">
				<div className="mx-auto px-6 max-w-[1160px] grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_auto] items-start">
					<div>
						<h2 id="visit-band-heading" className="text-3xl text-white mb-3">{visit("title")}</h2>
						<p className="text-[#e6dccb]">{visitPage("subtitle")}</p>
					</div>
					<div>
						<p className="text-[13px] tracking-[0.1em] uppercase text-[#e2c48b] mb-2">{visit("hours")}</p>
						<p>
							{footer("hoursWeekend", { opens: SITE.hours.opens, closes: SITE.hours.closes })}
							<br />
							{footer("hoursByAppointment")}
						</p>
					</div>
					<div>
						<p className="text-[13px] tracking-[0.1em] uppercase text-[#e2c48b] mb-2">{visit("contact")}</p>
						<address className="not-italic flex flex-col">
							{SITE.phones.map((ph) => (
								<a key={ph.tel} href={`tel:${ph.tel}`} className="block hover:text-[var(--color-gold)]">
									{ph.display}
								</a>
							))}
							<a href={`mailto:${SITE.email}`} className="block hover:text-[var(--color-gold)]">{SITE.email}</a>
							<span className="block">{formatAddress(locale)}</span>
						</address>
					</div>
					<div className="flex flex-col gap-3">
						<Link href="/visit" className="btn btn-gold text-sm tracking-widest uppercase font-medium text-center">
							{visit("book")}
						</Link>
						<a
							href={mapsDirectionsUrl}
							target="_blank"
							rel="noopener noreferrer"
							className="btn btn-primary !border-white text-sm tracking-widest uppercase font-medium text-center hover:!bg-white hover:!text-[var(--color-dark)]"
						>
							{actionBar("directions")}
						</a>
					</div>
				</div>
			</section>

			{/* ══════════════════════════════════════════
          FAQ (visible Q&A = FAQPage schema). Only owner-confirmed answers are in
          the schema; the "where to buy" answer is a TODO, shown outside production.
      ══════════════════════════════════════════ */}
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFaqSchema(faqItems)) }}
			/>
			<section className="section faq" aria-labelledby="faq-heading">
				<div className="container mx-auto px-6 max-w-[900px]">
					<h2 id="faq-heading" className="text-3xl md:text-4xl mb-6">{faqT("title")}</h2>
					{faqItems.map((f) => (
						<details key={f.q}>
							<summary>{f.q}</summary>
							<p>{f.a}</p>
						</details>
					))}
					{process.env.NODE_ENV !== "production" && (
						<details>
							<summary>{faqT("q4")}</summary>
							<p className="todo">{faqT("a4Todo")}</p>
						</details>
					)}
				</div>
			</section>
		</>
	);
}
