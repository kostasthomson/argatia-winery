import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import PageHero from "@/components/ui/page-hero";
import MapFacade from "@/components/ui/map-facade";
import BookingForm from "@/components/visit/booking-form";
import { localizedAlternates } from "@/lib/seo";
import { SITE, formatAddress, mapsDirectionsUrl, pick } from "@/lib/site";
import { getExperiences } from "@/lib/content-server";
import { pickText } from "@/lib/content-docs";

interface VisitPageProps {
	params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: VisitPageProps): Promise<Metadata> {
	const { locale } = await params;
	const t = await getTranslations({ locale, namespace: "visit.meta" });
	return {
		title: t("title"),
		description: t("description"),
		alternates: localizedAlternates(locale, "/visit"),
	};
}

// Experiences are managed in the admin panel
export const revalidate = 300;

const MAP_EMBED = `https://www.google.com/maps?q=${SITE.geo.latitude},${SITE.geo.longitude}&z=14&output=embed`;

/**
 * Visit page (mockup screen 5). Hours, phones and address come from
 * src/lib/site.ts; experiences from the admin panel (price and duration show
 * only once the owner fills them in).
 */
export default async function VisitPage({ params }: VisitPageProps) {
	const { locale } = await params;
	setRequestLocale(locale);
	const t = await getTranslations({ locale, namespace: "visit" });
	const contact = await getTranslations({ locale, namespace: "contact" });
	const { opens, closes } = SITE.hours;
	const experiences = (await getExperiences()).map((e) => ({
		id: e.id,
		title: pickText(locale, e.title_el, e.title_en),
		text: pickText(locale, e.text_el, e.text_en),
		cta: pickText(locale, e.cta_el, e.cta_en),
		price: e.price,
		duration: pickText(locale, e.duration_el ?? "", e.duration_en),
	}));

	return (
		<>
			<PageHero
				src="/images/winery-house.jpg"
				alt={t("hero.alt")}
				title={t("hero.title")}
				subtitle={t("hero.subtitle")}
				heightClass="h-[420px]"
				objectPosition="50% 45%"
			/>

			<section className="section" aria-labelledby="hours-heading">
				<div className="mx-auto w-full max-w-[1160px] px-6 md:px-7">
					<h2 id="hours-heading" className="sr-only">{t("hours.label")}</h2>
					<div className="grid gap-6 bg-[var(--color-background)] p-6 md:p-8 grid-cols-[repeat(auto-fit,minmax(240px,1fr))]">
						<div>
							<p className="eyebrow-sm">{t("hours.weekend")}</p>
							<p className="text-[28px] m-0" style={{ fontFamily: "var(--font-serif)" }}>{t("hours.times", { opens, closes })}</p>
							<p className="m-0 text-[var(--color-text-muted)]">{t("hours.weekendNote")}</p>
						</div>
						<div>
							<p className="eyebrow-sm">{t("hours.weekdays")}</p>
							<p className="text-[28px] m-0" style={{ fontFamily: "var(--font-serif)" }}>{t("hours.weekdaysValue")}</p>
							<p className="m-0 text-[var(--color-text-muted)]">
								{SITE.phones.map((p, i) => (
									<span key={p.tel}>
										{i > 0 && " · "}
										<a href={`tel:${p.tel}`} className="hover:underline">{p.display}</a>
									</span>
								))}
							</p>
						</div>
						<div>
							<p className="eyebrow-sm">{t("hours.address")}</p>
							<p className="m-0 text-[17px]">
								{formatAddress(locale)}, {pick(SITE.address.region, locale)}
								<br />
								{t("hours.gps", { lat: SITE.geo.latitude.toFixed(4), lng: SITE.geo.longitude.toFixed(4) })}
							</p>
						</div>
					</div>

					{experiences.length > 0 && (
					<>
					<h2 className="text-[32px] mt-12 mb-5">{t("experiences.title")}</h2>
					<div className="grid gap-5 grid-cols-[repeat(auto-fit,minmax(260px,1fr))]">
						{experiences.map((e) => (
							<article key={e.id} className="bg-white border border-[#e7dfd1] p-6 flex flex-col">
								<h3 className="text-2xl mb-2">{e.title}</h3>
								<p className="text-[#3a3530] flex-1">{e.text}</p>
								{(e.duration || e.price) && (
									<p className="text-sm text-[var(--color-text-muted)] mt-3">
										{e.duration && t("experiences.duration", { value: e.duration })}
										{e.duration && e.price && " · "}
										{e.price && t("experiences.from", { price: e.price })}
									</p>
								)}
								<a href="#book" className="btn btn-outline self-start mt-5 text-xs uppercase tracking-widest font-medium">
									{e.cta || t("form.title")}
								</a>
							</article>
						))}
					</div>
					</>
					)}
				</div>
			</section>

			<section id="book" className="section-alt scroll-mt-24" aria-labelledby="book-heading">
				<div className="mx-auto w-full max-w-[1160px] px-6 md:px-7 grid gap-12 md:grid-cols-[7fr_5fr] items-start">
					<div className="relative">
						<h2 id="book-heading" className="text-[32px] mb-2">{t("form.title")}</h2>
						<p className="text-lg text-[var(--color-text-muted)] mb-6">{t("form.lead")}</p>
						<BookingForm locale={locale} />
					</div>
					<aside aria-labelledby="how-heading">
						<h3 id="how-heading" className="text-2xl mb-3">{t("how.title")}</h3>
						<MapFacade
							src={MAP_EMBED}
							title={contact("mapTitle")}
							label={t("how.mapButton")}
							hint={t("how.mapLoad")}
							className="h-[280px] mb-4"
						/>
						<p className="text-[15px] mb-4">
							{formatAddress(locale)}, {pick(SITE.address.region, locale)}
							<br />
							{t("how.note")}
						</p>
						<a href={mapsDirectionsUrl} className="btn btn-outline w-full text-center" target="_blank" rel="noopener noreferrer">
							{t("how.directions")}
						</a>
					</aside>
				</div>
			</section>
		</>
	);
}
