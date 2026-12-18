import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { localizedAlternates } from "@/lib/seo";
import { SITE, formatAddress, pick } from "@/lib/site";

interface PrivacyPageProps {
	params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PrivacyPageProps): Promise<Metadata> {
	const { locale } = await params;
	const t = await getTranslations({ locale, namespace: "privacy.meta" });
	return {
		title: t("title"),
		description: t("description"),
		alternates: localizedAlternates(locale, "/privacy"),
	};
}

export default async function PrivacyPage({ params }: PrivacyPageProps) {
	const { locale } = await params;
	setRequestLocale(locale);
	const t = await getTranslations({ locale, namespace: "privacy" });
	const vars = {
		name: pick(SITE.legalName, locale),
		address: formatAddress(locale),
		email: SITE.email,
		phone: SITE.phones.map((p) => p.display).join(", "),
	};

	return (
		<article className="section">
			<div className="mx-auto w-full max-w-[760px] px-6">
				<h1 className="text-[clamp(2rem,4vw,3rem)]">{t("title")}</h1>
				<p className="text-[var(--color-text-muted)] mt-2 mb-10">{t("updated")}</p>

				<section className="mb-8" aria-labelledby="p-controller">
					<h2 id="p-controller" className="text-2xl mb-2">{t("controller.title")}</h2>
					<p>{t("controller.text", vars)}</p>
				</section>

				<section className="mb-8" aria-labelledby="p-data">
					<h2 id="p-data" className="text-2xl mb-2">{t("data.title")}</h2>
					<ul className="list-disc pl-6 space-y-2">
						<li>{t("data.contact")}</li>
						<li>{t("data.newsletter")}</li>
						<li>{t("data.speed")}</li>
					</ul>
				</section>

				<section className="mb-8" aria-labelledby="p-purpose">
					<h2 id="p-purpose" className="text-2xl mb-2">{t("purpose.title")}</h2>
					<ul className="list-disc pl-6 space-y-2">
						<li>{t("purpose.contact")}</li>
						<li>{t("purpose.newsletter")}</li>
					</ul>
				</section>

				{(["recipients", "retention", "rights", "cookies"] as const).map((k) => (
					<section key={k} className="mb-8" aria-labelledby={`p-${k}`}>
						<h2 id={`p-${k}`} className="text-2xl mb-2">{t(`${k}.title`)}</h2>
						<p>{t(`${k}.text`, vars)}</p>
					</section>
				))}
			</div>
		</article>
	);
}
