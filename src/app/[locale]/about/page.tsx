import { useTranslations, useLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { use } from "react";
import type { Metadata } from "next";
import { localizedAlternates, localizedPath } from "@/lib/seo";
import { buildPeopleSchema } from "@/lib/schema";
import PageHero from "@/components/ui/page-hero";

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

/**
 * About page — company history, Argatia heritage meaning, philosophy pillars, and team bios.
 * All content is served from next-intl translations (messages/el.json, messages/en.json).
 */
export default function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
	setRequestLocale(use(params).locale);
	const t = useTranslations("about");
	const team = useTranslations("about.team");

	const founders = [
		{
			key: "panagiotis",
			role: team("panagiotis.role"),
			name: team("panagiotis.name"),
			bio: team("panagiotis.bio"),
		},
		{
			key: "charoula",
			role: team("charoula.role"),
			name: team("charoula.name"),
			bio: team("charoula.bio"),
		},
	];

	const secondGen = [
		{
			key: "christoforos",
			role: team("christoforos.role"),
			name: team("christoforos.name"),
			bio: team("christoforos.bio"),
		},
		{
			key: "konstantinos",
			role: team("konstantinos.role"),
			name: team("konstantinos.name"),
			bio: team("konstantinos.bio"),
		},
	];

	const philosophyPillars = [
		{ icon: "🌿", titleKey: "organic", textKey: "organicText" },
		{ icon: "🍇", titleKey: "greek", textKey: "greekText" },
		{ icon: "🏔️", titleKey: "terroir", textKey: "terroirText" },
	] as const;

	const locale = useLocale();
	const people = buildPeopleSchema(
		[...founders, ...secondGen].map((p) => ({
			id: p.key,
			name: p.name,
			jobTitle: p.role,
			description: p.bio,
		})),
		localizedPath(locale, "/about"),
	);

	return (
		<>
			{people.map((person) => (
				<script
					key={person["@id"]}
					type="application/ld+json"
					dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
				/>
			))}
			<PageHero
				src="/images/winery-house.jpg"
				alt={t("heroAlt")}
				title={t("title")}
				objectPosition="center"
			/>

			{/* ══════════════════════════════════════════
          HISTORY
      ══════════════════════════════════════════ */}
			<section className="section" aria-labelledby="history-heading">
				<div className="container mx-auto px-6 max-w-[1200px]">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
						<div className="fade-in">
							<h2
								id="history-heading"
								className="text-3xl font-normal mb-8"
								style={{ fontFamily: "var(--font-serif)" }}
							>
								{t("history.title")}
							</h2>
							<div className="space-y-5 text-[var(--color-dark)] font-normal leading-relaxed">
								<p>{t("history.founding")}</p>
								<p>{t("history.vineyards")}</p>
								<p>{t("history.tourism")}</p>
								<p>{t("history.secondGen")}</p>
							</div>
						</div>
						{/* Timeline visual */}
						<div className="fade-in space-y-6" aria-label="Timeline">
							{[
								{
									year: "2000",
									label: t("history.founding").substring(0, 60) + "…",
								},
								{
									year: "2008",
									label: t("history.vineyards").substring(0, 60) + "…",
								},
								{
									year: "2025",
									label: t("history.secondGen").substring(0, 60) + "…",
								},
							].map(({ year, label }) => (
								<div key={year} className="flex gap-6 items-start">
									<div className="flex-shrink-0 w-16 text-right">
										<span
											className="text-2xl font-normal text-[var(--color-gold-ink)]"
											style={{ fontFamily: "var(--font-serif)" }}
										>
											{year}
										</span>
									</div>
									<div className="flex-shrink-0 flex flex-col items-center pt-2">
										<div className="w-3 h-3 rounded-full bg-[var(--color-gold)]" />
										<div
											className="w-px flex-1 bg-[var(--color-border)] mt-2"
											style={{ minHeight: "40px" }}
										/>
									</div>
									<p className="text-sm text-[var(--color-text-muted)] font-normal leading-relaxed pt-1">
										{label}
									</p>
								</div>
							))}
						</div>
					</div>
				</div>
			</section>

			{/* ══════════════════════════════════════════
          ARGATIA HERITAGE
      ══════════════════════════════════════════ */}
			<section className="section-alt" aria-labelledby="argatia-heading">
				<div className="container mx-auto px-6 max-w-[1200px]">
					<div className="max-w-3xl mx-auto text-center fade-in">
						<h2 id="argatia-heading" className="section-title">
							{t("argatia.title")}
						</h2>
						<div
							className="w-16 h-px bg-[var(--color-gold)] mx-auto mb-8"
							aria-hidden="true"
						/>
						<blockquote className="text-lg font-normal leading-relaxed text-[var(--color-dark)] italic border-l-2 border-[var(--color-gold)] pl-6 text-left">
							{t("argatia.text")}
						</blockquote>
					</div>
				</div>
			</section>

			{/* ══════════════════════════════════════════
          PHILOSOPHY PILLARS
      ══════════════════════════════════════════ */}
			<section className="section" aria-labelledby="philosophy-heading">
				<div className="container mx-auto px-6 max-w-[1200px]">
					<h2 id="philosophy-heading" className="section-title">
						{t("philosophy.title")}
					</h2>

					<div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
						{philosophyPillars.map(({ icon, titleKey, textKey }) => (
							<div
								key={titleKey}
								className="text-center p-8 rounded-xl border border-[var(--color-border)] hover:border-[var(--color-gold)] transition-colors duration-300 fade-in"
							>
								<div className="text-4xl mb-4" aria-hidden="true">
									{icon}
								</div>
								<h3
									className="text-lg font-normal mb-4 text-[var(--color-gold-ink)]"
									style={{ fontFamily: "var(--font-serif)" }}
								>
									{t(`philosophy.${titleKey}`)}
								</h3>
								<p className="text-sm text-[var(--color-text-muted)] leading-relaxed font-normal">
									{t(`philosophy.${textKey}`)}
								</p>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* ══════════════════════════════════════════
          TEAM — FOUNDERS
      ══════════════════════════════════════════ */}
			<section className="section-alt" aria-labelledby="founders-heading">
				<div className="container mx-auto px-6 max-w-[1200px]">
					<h2 id="founders-heading" className="section-title">
						{t("team.title")}
					</h2>
					<p className="section-subtitle">{t("team.subtitle")}</p>

					{/* Founders row */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-3xl mx-auto mb-12">
						{founders.map(({ key, role, name, bio }) => (
							<article key={key} className="text-center fade-in">
								<div
									className="w-28 h-28 mx-auto mb-5 rounded-full bg-gradient-to-br from-[var(--color-gold-light)] to-[var(--color-background)] flex items-center justify-center border-2 border-[var(--color-gold-medium)]"
									aria-hidden="true"
								>
									<span className="text-3xl">🍷</span>
								</div>
								<p className="text-xs tracking-widest uppercase text-[var(--color-gold-ink)] mb-1">
									{role}
								</p>
								<h3
									className="text-xl font-normal mb-3"
									style={{ fontFamily: "var(--font-serif)" }}
								>
									{name}
								</h3>
								<p className="text-sm text-[var(--color-text-muted)] leading-relaxed font-normal">
									{bio}
								</p>
							</article>
						))}
					</div>

					{/* Second generation */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-3xl mx-auto">
						{secondGen.map(({ key, role, name, bio }) => (
							<article key={key} className="text-center fade-in">
								<div
									className="w-28 h-28 mx-auto mb-5 rounded-full bg-gradient-to-br from-[var(--color-gold-light)] to-[var(--color-background)] flex items-center justify-center border-2 border-[var(--color-gold-medium)]"
									aria-hidden="true"
								>
									<span className="text-3xl">✦</span>
								</div>
								<p className="text-xs tracking-widest uppercase text-[var(--color-gold-ink)] mb-1">
									{role}
								</p>
								<h3
									className="text-xl font-normal mb-3"
									style={{ fontFamily: "var(--font-serif)" }}
								>
									{name}
								</h3>
								<p className="text-sm text-[var(--color-text-muted)] leading-relaxed font-normal">
									{bio}
								</p>
							</article>
						))}
					</div>
				</div>
			</section>
		</>
	);
}
