import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { useTranslations, useLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { localizedAlternates, localizedPath } from "@/lib/seo";
import { getWineBySlug, localizeWine, wineSlug } from "@/lib/wines";
import { getVineyards, getWines } from "@/lib/content-server";
import { pickText } from "@/lib/content-docs";
import { buildBreadcrumbSchema, buildFaqSchema, buildWineProductSchema } from "@/lib/schema";
import WineCard from "@/components/wines/wine-card";
import type { Vineyard } from "@/types/vineyard";
import type { Wine } from "@/types/wine";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

// Wines are managed in the admin panel: new slugs render on demand, then refresh every 5 minutes.
export const dynamicParams = true;
export const revalidate = 300;

export async function generateStaticParams() {
  const wines = await getWines();
  return routing.locales.flatMap((locale) =>
    wines.map((w) => ({ locale, slug: wineSlug(w, locale) })),
  );
}

const hrefFor = (wine: Wine, locale: string) =>
  ({ pathname: "/wines/[slug]", params: { slug: wineSlug(wine, locale) } }) as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const wine = getWineBySlug(await getWines(), locale, slug);
  if (!wine) return {};
  const t = await getTranslations({ locale, namespace: "wine" });
  const w = localizeWine(wine, locale);
  const description = `${w.name}: ${w.answer}`.slice(0, 200);
  return {
    title: `${w.name} · ${w.typeLabel}`,
    description,
    alternates: localizedAlternates(locale, hrefFor(wine, locale), {
      el: hrefFor(wine, "el"),
      en: hrefFor(wine, "en"),
    }),
    openGraph: {
      title: w.name,
      description: t("metaSuffix", { type: w.typeLabel }),
      type: "website",
      ...(wine.lifestyleImage ? { images: [wine.lifestyleImage] } : {}),
    },
  };
}

export default async function WinePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const wines = await getWines();
  const wine = getWineBySlug(wines, locale, slug);
  if (!wine) notFound();

  return <WineView wine={wine} wines={wines} vineyardsData={await getVineyards()} />;
}

function WineView({ wine, wines, vineyardsData }: { wine: Wine; wines: Wine[]; vineyardsData: Vineyard[] }) {
  const t = useTranslations("wine");
  const locale = useLocale();
  const w = localizeWine(wine, locale);
  const url = localizedPath(locale, hrefFor(wine, locale));

  const vineyards = (wine.vineyardIds ?? [])
    .map((id) => vineyardsData.find((v) => v.id === id))
    .map((v) => (v ? pickText(locale, v.name_el, v.name_en) : null))
    .filter(Boolean)
    .join(" / ");

  type Spec = { label: string; value: React.ReactNode };
  const specs = ([
    { label: t("spec.variety"), value: w.varieties.join(", ") },
    wine.appellation ? { label: t("spec.appellation"), value: wine.appellation } : null,
    vineyards
      ? {
          label: t("spec.vineyard"),
          value: (
            <Link href="/vineyards" className="text-[var(--color-gold-ink)] underline underline-offset-4">
              {vineyards}
            </Link>
          ),
        }
      : null,
    w.ageing ? { label: t("spec.ageing"), value: w.ageing } : null,
    wine.abv != null ? { label: t("spec.abv"), value: `${wine.abv}% vol` } : null,
    wine.servingTemp ? { label: t("spec.serving"), value: `${wine.servingTemp} °C` } : null,
    wine.vintage ? { label: t("spec.vintage"), value: wine.vintage } : null,
    wine.bottles != null ? { label: t("spec.bottles"), value: t("bottlesBadge", { count: wine.bottles }) } : null,
    wine.organic ? { label: t("spec.organic"), value: t("spec.organicValue") } : null,
  ] as (Spec | null)[]).filter((s): s is Spec => s !== null);

  const tags = [
    wine.appellation,
    w.varieties.join(", "),
    wine.organic ? t("organicTag") : null,
    wine.vintage ? t("vintageTag", { value: wine.vintage }) : null,
  ].filter(Boolean) as string[];

  const profile = wine.profile;
  const related = wines.filter((x) => x.id !== wine.id);

  const schemas = [
    buildWineProductSchema({
      url,
      name: w.name,
      description: w.answer,
      images: [wine.image, wine.lifestyleImage].filter(Boolean) as string[],
      varieties: w.varieties,
      abv: wine.abv,
      appellation: wine.appellation,
      bottles: wine.bottles,
      locale,
    }),
    buildBreadcrumbSchema([
      { name: t("home"), url: localizedPath(locale, "/") },
      { name: t("list"), url: localizedPath(locale, "/wines") },
      { name: w.name, url },
    ]),
    ...(w.faq.length ? [buildFaqSchema(w.faq)] : []),
  ];

  return (
    <>
      {schemas.map((s, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />
      ))}

      <div className="mx-auto w-full max-w-[1160px] px-6 md:px-7">
        <nav aria-label={t("crumbLabel")} className="py-[18px] text-[13px] text-[var(--color-text-muted)]">
          <ol className="flex flex-wrap gap-x-2">
            <li><Link href="/" className="no-underline hover:underline">{t("home")}</Link> <span aria-hidden="true">›</span></li>
            <li><Link href="/wines" className="no-underline hover:underline">{t("list")}</Link> <span aria-hidden="true">›</span></li>
            <li aria-current="page">{w.name}</li>
          </ol>
        </nav>

        <div className="grid gap-10 md:gap-14 md:grid-cols-[5fr_7fr] pb-14">
          {/* Bottle + lifestyle photo */}
          <div>
            <div className={`md:sticky md:top-28 grid gap-3 ${wine.lifestyleImage ? "grid-cols-2" : "grid-cols-1"}`}>
              <div className="grid place-items-center h-[340px] md:h-[520px] bg-[radial-gradient(circle_at_50%_55%,#f1e6d1,#faf7f2_65%)]">
                <Image
                  src={wine.image}
                  alt={w.imageAlt}
                  width={171}
                  height={450}
                  priority
                  sizes="(max-width: 768px) 40vw, 200px"
                  className="h-[290px] md:h-[440px] w-auto"
                />
              </div>
              {wine.lifestyleImage && (
                <div className="relative h-[340px] md:h-[520px]">
                  <Image
                    src={wine.lifestyleImage}
                    alt={w.lifestyleAlt ?? ""}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    quality={72}
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Text */}
          <div>
            <p className="text-[13.5px] tracking-[0.08em] text-[var(--color-gold-ink)] font-medium mb-2">
              {[wine.appellation, w.typeLabel].filter(Boolean).join(" · ")}
            </p>
            <h1 className="text-[clamp(2.5rem,5vw,3.75rem)] leading-[1.1]">{w.name}</h1>
            <p className="text-[19px] max-w-[640px] mt-4 mb-[22px] text-[#3a3530]">{w.answer}</p>

            <ul className="flex flex-wrap gap-2 mb-[26px] list-none p-0">
              {tags.map((tag) => (
                <li key={tag} className="border border-[#e7dfd1] bg-white px-3 py-1 text-[13px]">{tag}</li>
              ))}
              {wine.bottles != null && (
                <li className="border border-[#e7dfd1] bg-white px-3 py-1 text-[13px]">
                  {t("bottlesBadge", { count: wine.bottles })}
                </li>
              )}
            </ul>

            <div className="flex flex-wrap gap-2.5 mb-[30px]">
              <Link
                href={{ pathname: "/wines/[slug]/sheet", params: { slug: wineSlug(wine, locale) } }}
                className="btn btn-gold text-xs uppercase tracking-widest font-medium"
              >
                {t("techSheet")}
              </Link>
              <Link href="/contact" className="btn btn-outline text-xs uppercase tracking-widest font-medium">
                {t("whereToBuy")}
              </Link>
            </div>

            <h2 className="text-[28px] mb-1.5">{t("pairsWith")}</h2>
            <p className="mb-5 text-base">{w.pairing}</p>

            {profile && (
              <section aria-labelledby="profile-h">
                <h2 id="profile-h" className="text-[28px] mb-1.5">{t("profile")}</h2>
                <div className="mb-2">
                  {(["body", "acidity", "tannin", "fruit"] as const).map((k) => (
                    <div key={k} className="grid grid-cols-[120px_1fr] gap-3.5 items-center my-2.5 text-sm">
                      <span id={`ax-${k}`}>{t(`axes.${k}`)}</span>
                      <div
                        role="meter"
                        aria-labelledby={`ax-${k}`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={profile[k]}
                        className="relative h-1 bg-[#ece3d2]"
                      >
                        <i className="absolute inset-y-0 left-0 bg-[var(--color-gold)]" style={{ width: `${profile[k]}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {/* Mockup screen 4: bars appear once the winemaker supplies values (admin panel → Κρασιά).
                Until then a marked TODO shows outside production; nothing is invented. */}
            {!profile && process.env.NODE_ENV !== "production" && (
              <section aria-labelledby="profile-h">
                <h2 id="profile-h" className="text-[28px] mb-1.5">{t("profile")}</h2>
                <p className="todo mb-2 text-sm">{t("profileTodo")}</p>
              </section>
            )}

            <dl className="grid sm:grid-cols-2 gap-x-8 my-6">
              {specs.map((s) => (
                <div key={s.label} className="border-t border-[#e7dfd1] py-3">
                  <dt className="text-xs tracking-[0.08em] uppercase text-[var(--color-gold-ink)] font-medium">{s.label}</dt>
                  <dd className="mt-0.5 text-[15px]">{s.value}</dd>
                </div>
              ))}
            </dl>

            {w.faq.length > 0 && (
              <section aria-labelledby="faq-h" className="faq">
                <h2 id="faq-h" className="text-[28px] mb-2">{t("faq")}</h2>
                {w.faq.map((f) => (
                  <details key={f.q} className="border-b border-[#e7dfd1] py-4 group">
                    <summary className="cursor-pointer font-serif-display text-[21px] list-none flex justify-between gap-4">
                      {f.q}
                      <span className="text-[var(--color-gold-ink)] group-open:hidden" aria-hidden="true">+</span>
                      <span className="text-[var(--color-gold-ink)] hidden group-open:inline" aria-hidden="true">–</span>
                    </summary>
                    <p className="mt-2.5 text-[var(--color-text-muted)] max-w-[760px]">{f.a}</p>
                  </details>
                ))}
              </section>
            )}
          </div>
        </div>
      </div>

      <section className="bg-[var(--color-background)] py-12" aria-labelledby="related-h">
        <div className="mx-auto w-full max-w-[1160px] px-6 md:px-7">
          <h2 id="related-h" className="text-[30px]">{t("related")}</h2>
          <div className="grid gap-[18px] mt-6 grid-cols-[repeat(auto-fit,minmax(180px,1fr))]">
            {related.map((x) => (
              <WineCard key={x.id} wine={x} compact />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
