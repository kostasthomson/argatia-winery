import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { localizedAlternates, localizedPath } from "@/lib/seo";
import { buildPeopleSchema } from "@/lib/schema";
import { getTeam } from "@/lib/content-server";
import { pickText } from "@/lib/content-docs";
import timeline from "@/data/timeline.json";

interface AboutPageProps {
	params: Promise<{ locale: string }>;
}

export async function generateMetadata({
	params,
}: AboutPageProps): Promise<Metadata> {
	const { locale } = await params;
	const t = await getTranslations({ locale, namespace: "about.meta" });
	return {
		title: t("title"),
		description: t("description"),
		alternates: localizedAlternates(locale, "/about"),
	};
}

// People are managed in the admin panel
export const revalidate = 300;

/**
 * Winery page (mockup screen 2): intro + photo, timeline (only dates the
 * owner's documents agree on; conflicts live in src/data/timeline.json as
 * TODOs), founder quote, meaning of "Αργατία", the people (admin panel) with Person schema.
 */
export default async function AboutPage({ params }: AboutPageProps) {
	const { locale } = await params;
	setRequestLocale(locale);
	const t = await getTranslations({ locale, namespace: "about" });
	const team = (await getTeam()).map((p) => ({
		id: p.id,
		name: pickText(locale, p.name_el, p.name_en),
		role: pickText(locale, p.role_el, p.role_en),
		bio: pickText(locale, p.bio_el, p.bio_en),
		photo: p.photo,
		alt: pickText(locale, p.photoAlt_el, p.photoAlt_en),
	}));

	const people = buildPeopleSchema(
		team.map((p) => ({
			id: p.id,
			name: p.name,
			jobTitle: p.role,
			description: p.bio,
			image: p.photo ?? undefined,
		})),
		localizedPath(locale, "/about"),
	);

	// Only confirmed milestones are published; the rest stay TODOs in the data file
	const milestones = timeline.filter((m) => m.confirmed && m.key);

	return (
		<>
			{people.map((person) => (
				<script
					key={person["@id"]}
					type="application/ld+json"
					dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
				/>
			))}

			<section className="bg-white py-12 md:py-16" aria-labelledby="about-heading">
				<div className="mx-auto w-full max-w-[1160px] px-6 md:px-7 grid gap-10 md:gap-14 md:grid-cols-[6fr_5fr] items-center">
					<div>
						<p className="text-[13.5px] tracking-[0.12em] uppercase text-[var(--color-gold-ink)] font-medium mb-3">
							{t("hero.eyebrow")}
						</p>
						<h1 id="about-heading" className="text-[clamp(2.25rem,4.6vw,3.5rem)] leading-[1.1]">
							{t("hero.title")}
						</h1>
						<p className="text-[17px] mt-5 text-[#3a3530]">{t("hero.intro")}</p>
						<Link href="/visit" className="btn btn-outline mt-7 text-xs uppercase tracking-widest font-medium">
							{t("hero.visitCta")}
						</Link>
					</div>
					<div className="relative aspect-[4/3]">
						<Image
							src="/images/winery-house.jpg"
							alt={t("hero.alt")}
							fill
							priority
							sizes="(max-width: 768px) 100vw, 45vw"
							quality={72}
							className="object-cover"
						/>
					</div>
				</div>
			</section>

			<section className="section-alt" aria-labelledby="timeline-heading">
				<div className="mx-auto w-full max-w-[1160px] px-6 md:px-7 grid gap-12 md:gap-16 md:grid-cols-2 items-start">
					<div>
						<h2 id="timeline-heading" className="text-[32px] mb-6">{t("timeline.title")}</h2>
						<ol className="list-none p-0" aria-label={t("timeline.label")}>
							{milestones.map((m) => (
								<li key={m.year} className="grid grid-cols-[64px_16px_1fr] gap-4 pb-6">
									<span className="text-2xl text-[var(--color-gold-ink)] text-right" style={{ fontFamily: "var(--font-serif)" }}>
										{m.year}
									</span>
									<span className="flex flex-col items-center pt-2.5" aria-hidden="true">
										<i className="block w-3 h-3 rounded-full bg-[var(--color-gold)]" />
										<i className="block w-px flex-1 bg-[var(--color-border)] mt-2" />
									</span>
									<span className="text-[#3a3530] pt-0.5">
										{t(`timeline.${m.key as "y2000" | "y2008" | "y2019" | "y2020"}`)}
									</span>
								</li>
							))}
						</ol>
					</div>

					<div className="md:self-center">
						<blockquote className="m-0 border-l-2 border-[var(--color-gold)] pl-6">
							<p className="text-[clamp(1.5rem,2.6vw,2rem)] leading-snug" style={{ fontFamily: "var(--font-serif)" }}>
								«{t("quote.text")}»
							</p>
							<footer className="mt-3 text-sm text-[var(--color-text-muted)]">{t("quote.author")}</footer>
						</blockquote>
						<div className="mt-9 bg-white border border-[#e7dfd1] p-6">
							<h3 className="text-[22px] mb-2">{t("argatia.title")}</h3>
							<p className="text-[15px] text-[#3a3530]">{t("argatia.text")}</p>
						</div>
					</div>
				</div>
			</section>

			{team.length > 0 && (
			<section className="section" aria-labelledby="people-heading">
				<div className="mx-auto w-full max-w-[1160px] px-6 md:px-7">
					<h2 id="people-heading" className="text-[32px]">{t("people.title")}</h2>
					<p className="text-lg text-[var(--color-text-muted)] mb-8">{t("people.lead")}</p>
					<ul className="list-none p-0 grid gap-x-4 gap-y-8 md:gap-6 grid-cols-2 lg:grid-cols-4">
						{team.map((p) => (
							<li key={p.id}>
								<figure className="m-0">
									<div className="relative aspect-[4/5] bg-[#efe8dc]">
										{p.photo && (
											<Image
												src={p.photo}
												alt={p.alt || p.name}
												fill
												sizes="(max-width: 640px) 100vw, 280px"
												quality={72}
												className="object-cover"
											/>
										)}
									</div>
									<figcaption className="pt-4">
										<small className="block text-xs md:text-[13px] tracking-[0.08em] uppercase text-[var(--color-gold-ink)] font-medium">
											{p.role}
										</small>
										<h3 className="text-[18px] md:text-[22px] my-1.5">{p.name}</h3>
										{p.bio && <p className="hidden md:block text-[15px] text-[#3a3530]">{p.bio}</p>}
										{/* Phones: two portraits per row, tap for the bio */}
										{p.bio && <details className="md:hidden text-[15px] text-[#3a3530]">
											<summary className="cursor-pointer text-[var(--color-gold-ink)] underline underline-offset-4">{t("people.more")}</summary>
											<p className="mt-2">{p.bio}</p>
										</details>}
									</figcaption>
								</figure>
							</li>
						))}
					</ul>
				</div>
			</section>
			)}
		</>
	);
}
