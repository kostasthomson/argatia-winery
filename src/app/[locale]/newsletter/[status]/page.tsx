import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const STATUSES = ["confirmed", "invalid", "unsubscribed"] as const;
type Status = (typeof STATUSES)[number];

interface Props {
	params: Promise<{ locale: string; status: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
	return routing.locales.flatMap((locale) => STATUSES.map((status) => ({ locale, status })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { locale } = await params;
	const t = await getTranslations({ locale, namespace: "newsletter.meta" });
	// A one-off confirmation screen: keep it out of search results
	return { title: t("title"), robots: { index: false, follow: false } };
}

/** Result screen after clicking the confirm / unsubscribe link in an email. */
export default async function NewsletterStatusPage({ params }: Props) {
	const { locale, status } = await params;
	setRequestLocale(locale);
	if (!STATUSES.includes(status as Status)) notFound();
	const t = await getTranslations({ locale, namespace: "newsletter" });
	const s = status as Status;

	return (
		<section className="section">
			<div className="mx-auto w-full max-w-[640px] px-6 text-center">
				<h1 className="text-[clamp(2rem,4vw,2.75rem)] mb-4">{t(`${s}.title`)}</h1>
				<p className="text-lg mb-8">{t(`${s}.text`)}</p>
				<Link href="/" className="btn btn-gold text-xs uppercase tracking-widest font-medium">
					{t("home")}
				</Link>
			</div>
		</section>
	);
}
