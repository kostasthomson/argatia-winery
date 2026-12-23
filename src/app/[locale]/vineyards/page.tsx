import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { localizedAlternates, localizedPath } from "@/lib/seo";
import { buildVineyardPlaceSchema } from "@/lib/schema";
import { getVineyards } from "@/lib/content-server";
import { pickList, pickText } from "@/lib/content-docs";
import VineyardMap, { type MapVineyard } from "@/components/vineyards/vineyard-map";

// Vineyards are managed in the admin panel
export const revalidate = 300;

interface VineyardsPageProps {
	params: Promise<{ locale: string }>;
}

export async function generateMetadata({
	params,
}: VineyardsPageProps): Promise<Metadata> {
	const { locale } = await params;
	const t = await getTranslations({ locale, namespace: "vineyards.meta" });
	return {
		title: t("title"),
		description: t("description"),
		alternates: localizedAlternates(locale, "/vineyards"),
	};
}

/**
 * Vineyards page (mockup screen 4): text on a solid panel beside the aerial
 * photo, a keyboard-accessible schematic map, and one anchored article per
 * parcel (#krasna, #lakka, #xerolakos) with Place schema.
 */
export default async function VineyardsPage({ params }: VineyardsPageProps) {
	const { locale } = await params;
	setRequestLocale(locale);
	const t = await getTranslations({ locale, namespace: "vineyards" });
	const vineyardsData = await getVineyards();
	const loc = (el: string, en: string) => pickText(locale, el, en);

	const mapData: MapVineyard[] = vineyardsData.map((v) => ({
		id: v.id,
		anchor: v.anchor,
		name: loc(v.name_el, v.name_en),
		location: loc(v.location_el, v.location_en),
		elevationM: v.elevationM,
		established: v.established,
		soil: loc(v.soil_el, v.soil_en),
		varieties: pickList(locale, v.varieties_el, v.varieties_en).join(", "),
		point: v.mapPoint,
	}));

	const places = vineyardsData.map((v) =>
		buildVineyardPlaceSchema({
			url: `${localizedPath(locale, "/vineyards")}#${v.anchor}`,
			name: loc(v.name_el, v.name_en),
			description: loc(v.description_el, v.description_en),
			locality: loc(v.location_el, v.location_en),
			coordinates: v.coordinates,
			elevationM: v.elevationM,
			image: v.photo ?? undefined,
		}),
	);

	return (
		<>
			{places.map((p) => (
				<script
					key={p["@id"]}
					type="application/ld+json"
					dangerouslySetInnerHTML={{ __html: JSON.stringify(p) }}
				/>
			))}

			{/* Text on a solid panel, never over the photo */}
			<section className="grid md:grid-cols-[6fr_5fr] bg-white" aria-labelledby="vineyards-heading">
				<div className="px-6 py-12 md:px-14 md:py-16 flex flex-col justify-center">
					<p className="text-[13.5px] tracking-[0.12em] uppercase text-[var(--color-gold-ink)] font-medium mb-3">
						{t("hero.eyebrow")}
					</p>
					<h1 id="vineyards-heading" className="text-[clamp(2.25rem,4.5vw,3.4rem)] leading-[1.1]">
						{t("hero.title")}
					</h1>
					<p className="text-[17px] mt-5 text-[#3a3530] max-w-[620px]">{t("hero.intro")}</p>
				</div>
				<div className="relative min-h-[300px] md:min-h-[440px] md:max-h-[480px]">
					<Image
						src="/images/vineyard-aerial.jpg"
						alt={t("hero.alt")}
						fill
						priority
						sizes="(max-width: 768px) 100vw, 45vw"
						quality={72}
						className="object-cover"
					/>
				</div>
			</section>

			{mapData.length > 0 && (
			<section className="section" aria-labelledby="map-heading">
				<div className="mx-auto w-full max-w-[1160px] px-6 md:px-7">
					<h2 id="map-heading" className="sr-only">{t("map.label")}</h2>
					<VineyardMap vineyards={mapData} />
				</div>
			</section>
			)}

			{vineyardsData.length > 0 && (
			<section className="section-alt" aria-labelledby="parcels-heading">
				<div className="mx-auto w-full max-w-[1160px] px-6 md:px-7">
					<h2 id="parcels-heading" className="sr-only">{t("map.group")}</h2>
					<div className="space-y-16">
						{vineyardsData.map((v, i) => {
							const name = loc(v.name_el, v.name_en);
							return (
								<article
									key={v.id}
									id={v.anchor}
									className={`scroll-mt-28 grid gap-8 md:gap-12 md:grid-cols-2 items-center ${i % 2 ? "md:[&>*:first-child]:order-last" : ""}`}
								>
									{v.photo ? (
										<div className="relative h-72 md:h-96">
											<Image src={v.photo} alt={name} fill sizes="(max-width: 768px) 100vw, 560px" quality={72} className="object-cover" />
										</div>
									) : (
										/* TODO(owner): one photo per parcel (admin panel → Αμπελώνες) */
										<div className="photo-slot h-72 md:h-96">
											<p>
												{t("photoSlot", { name })}
												<br />
												<span className="text-sm">{t("photoPending")}</span>
											</p>
										</div>
									)}
									<div>
										<p className="text-xs tracking-[0.1em] uppercase text-[var(--color-gold-ink)] font-medium mb-2">
											{loc(v.location_el, v.location_en)}
										</p>
										<h3 className="text-3xl md:text-4xl mb-4">{name}</h3>
										<p className="leading-relaxed mb-6 text-[#3a3530]">{loc(v.description_el, v.description_en)}</p>
										<dl className="grid grid-cols-2 gap-4">
											{[
												[t("elevation"), t("elevationValue", { value: v.elevationM })],
												[t("established"), v.established ? String(v.established) : ""],
												[t("soil"), loc(v.soil_el, v.soil_en)],
												[t("varieties"), pickList(locale, v.varieties_el, v.varieties_en).join(", ")],
												[t("rootstock"), v.rootstock.join(", ")],
											].filter(([, value]) => value).map(([label, value]) => (
												<div key={label} className="border-l-2 border-[var(--color-gold-medium)] pl-4">
													<dt className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-1">{label}</dt>
													<dd className="text-sm text-[var(--color-dark)]">{value}</dd>
												</div>
											))}
										</dl>
									</div>
								</article>
							);
						})}
					</div>
				</div>
			</section>
			)}

			<section className="section" aria-labelledby="organic-heading">
				<div className="container mx-auto px-6 max-w-[1200px]">
					<div className="max-w-3xl mx-auto text-center">
						<h2 id="organic-heading" className="section-title">{t("organic.title")}</h2>
						<p className="text-lg leading-relaxed text-[var(--color-dark)] mb-8">{t("organic.text")}</p>
						<div className="inline-flex items-center gap-3 border border-[var(--color-gold)] rounded-full px-8 py-3">
							<span className="text-[var(--color-gold-ink)] text-lg" aria-hidden="true">✦</span>
							<span className="text-sm tracking-widest uppercase text-[var(--color-dark)]">{t("organic.certified")}</span>
						</div>
					</div>
				</div>
			</section>
		</>
	);
}
