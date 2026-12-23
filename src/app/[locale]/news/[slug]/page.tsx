import { getTranslations } from "next-intl/server";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { localizedAlternates, localizedPath } from "@/lib/seo";
import { SITE, SITE_URL, pick } from "@/lib/site";
import ArticleContent from "@/components/news/article-content";

// Always render on demand — article IDs aren't known at build time
// and Firestore can't be called without live credentials.
export const dynamic = "force-dynamic";

interface ArticlePageProps {
	params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({
	params,
}: ArticlePageProps): Promise<Metadata> {
	const { locale, slug: key } = await params;
	try {
		const { getPublishedNewsByKey, toClientNewsItem } = await import("@/lib/news");
		const item = await getPublishedNewsByKey(key);
		if (!item) return {};
		const article = toClientNewsItem(item);
		const title =
			locale === "el"
				? article.title_el
				: (article.title_en ?? article.title_el);
		const description =
			locale === "el"
				? (article.excerpt_el ?? undefined)
				: (article.excerpt_en ?? article.excerpt_el ?? undefined);

		return {
			title,
			description,
			openGraph: {
				title,
				description,
				images: article.imageUrl ? [article.imageUrl] : undefined,
				type: "article",
				publishedTime: article.date,
				modifiedTime: article.updatedAt,
			},
			alternates: localizedAlternates(locale, { pathname: "/news/[slug]", params: { slug: article.slug ?? article.id } }),
		};
	} catch {
		return {};
	}
}

export default async function NewsArticlePage({ params }: ArticlePageProps) {
	const { locale, slug: key } = await params;
	const t = await getTranslations({ locale, namespace: "news" });
	const tc = await getTranslations({ locale, namespace: "news.categories" });

	let article;
	try {
		const { getPublishedNewsByKey, toClientNewsItem } = await import("@/lib/news");
		const item = await getPublishedNewsByKey(key);
		if (!item) notFound();
		article = toClientNewsItem(item!);
	} catch {
		notFound();
	}

	// Old id URLs (and any non-canonical key) move permanently to the slug URL
	const canonicalKey = article.slug ?? article.id;
	if (canonicalKey !== key) {
		permanentRedirect(
			localizedPath(locale, { pathname: "/news/[slug]", params: { slug: canonicalKey } }),
		);
	}

	const title =
		locale === "el" ? article.title_el : (article.title_en ?? article.title_el);
	const content =
		locale === "el"
			? article.content_el
			: (article.content_en ?? article.content_el);
	const imageAlt =
		locale === "el"
			? (article.imageAlt_el ?? title)
			: (article.imageAlt_en ?? article.imageAlt_el ?? title);
	const dateFormatted = new Date(article.date).toLocaleDateString(
		locale === "el" ? "el-GR" : "en-US",
		{ timeZone: "Europe/Athens", year: "numeric", month: "long", day: "numeric" },
	);

	const newsArticleJsonLd = {
		"@context": "https://schema.org",
		"@type": "NewsArticle",
		headline: title,
		description:
			locale === "el"
				? (article.excerpt_el ?? title)
				: (article.excerpt_en ?? article.excerpt_el ?? title),
		articleSection: tc(article.category),
		image: article.imageUrl ?? undefined,
		datePublished: article.date,
		dateModified: article.updatedAt ?? article.date,
		author: {
			"@type": "Person",
			name: article.author,
		},
		publisher: {
			"@type": "Organization",
			name: pick(SITE.name, locale),
			logo: {
				"@type": "ImageObject",
				url: `${SITE_URL}/images/brand/logo-gold.png`,
			},
		},
		inLanguage: locale === "el" ? "el" : "en",
		mainEntityOfPage: {
			"@type": "WebPage",
			"@id": `${SITE_URL}${localizedPath(locale, { pathname: "/news/[slug]", params: { slug: canonicalKey } })}`,
		},
	};

	return (
		<>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(newsArticleJsonLd) }}
			/>

			{/* Hero */}
			<section className="relative flex items-center justify-center text-center text-white -mt-20 md:-mt-24 pt-20 md:pt-24 h-[480px]">
				<Image
					src={article.imageUrl ?? "/images/winery-hero.jpg"}
					alt=""
					fill
					priority
					sizes="100vw"
					quality={72}
					className="object-cover"
				/>
				<div
					className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60"
					aria-hidden="true"
				/>
				<div className="relative container mx-auto px-6 max-w-3xl">
					<h1 className="text-3xl md:text-5xl tracking-wide text-white [text-shadow:0_2px_24px_rgba(0,0,0,0.35)]">
						{title}
					</h1>
					<div
						className="w-16 h-px bg-[var(--color-gold)] mx-auto mt-6 mb-4"
						aria-hidden="true"
					/>
					<div className="flex items-center justify-center gap-4 text-sm text-white">
						<span className="uppercase tracking-wider border border-white px-2 py-0.5 text-xs">{tc(article.category)}</span>
						<span aria-hidden="true">·</span>
						<time dateTime={article.date}>{dateFormatted}</time>
						<span aria-hidden="true">·</span>
						<span>{article.author}</span>
					</div>
				</div>
			</section>

			{/* Article body */}
			<article className="section">
				<div className="container mx-auto px-6 max-w-3xl">
					{/* Back link */}
					<Link
						href="/news"
						className="inline-flex items-center gap-2 text-sm text-[var(--color-gold-ink)] hover:text-[var(--color-dark)] transition-colors mb-8"
					>
						<span aria-hidden="true">&larr;</span>
						{t("backToNews")}
					</Link>

					{/* Article image */}
					{article.imageUrl && (
						<div className="relative w-full aspect-video rounded-lg overflow-hidden mb-10">
							<Image
								src={article.imageUrl}
								alt={imageAlt}
								fill
								sizes="(max-width: 768px) 100vw, 768px"
								className="object-cover"
							/>
						</div>
					)}

					{/* HTML content — DOMPurify-sanitized client-side after hydration */}
					<ArticleContent
						html={content}
						className="prose prose-lg max-w-none prose-headings:font-normal prose-headings:tracking-wide prose-a:text-[var(--color-gold-ink)] prose-a:underline prose-blockquote:border-l-[var(--color-gold)] prose-blockquote:text-[var(--color-text-muted)] prose-img:rounded-lg prose-img:my-4 prose-hr:border-[var(--color-border)]"
					/>

					{/* Bottom nav */}
					<div className="mt-16 pt-8 border-t border-[var(--color-border)]">
						<Link
							href="/news"
							className="btn btn-outline text-sm tracking-widest uppercase"
						>
							{t("backToNews")}
						</Link>
					</div>
				</div>
			</article>
		</>
	);
}
