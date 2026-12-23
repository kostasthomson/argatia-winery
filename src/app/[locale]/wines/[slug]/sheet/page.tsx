import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { useTranslations, useLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { localizedAlternates } from "@/lib/seo";
import { SITE, formatAddress, pick } from "@/lib/site";
import { getWineBySlug, localizeWine, wineSlug } from "@/lib/wines";
import { getVineyards, getWines } from "@/lib/content-server";
import { pickText } from "@/lib/content-docs";
import PrintButton from "@/components/wines/print-button";
import type { Vineyard } from "@/types/vineyard";
import type { Wine } from "@/types/wine";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export const dynamicParams = true;
export const revalidate = 300;

export async function generateStaticParams() {
  const wines = await getWines();
  return routing.locales.flatMap((locale) =>
    wines.map((w) => ({ locale, slug: wineSlug(w, locale) })),
  );
}

const hrefFor = (wine: Wine, locale: string) =>
  ({ pathname: "/wines/[slug]/sheet", params: { slug: wineSlug(wine, locale) } }) as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const wine = getWineBySlug(await getWines(), locale, slug);
  if (!wine) return {};
  const t = await getTranslations({ locale, namespace: "sheet" });
  return {
    title: `${t("title")} · ${localizeWine(wine, locale).name}`,
    // A print utility page, not a landing page
    robots: { index: false, follow: true },
    alternates: localizedAlternates(locale, hrefFor(wine, locale), {
      el: hrefFor(wine, "el"),
      en: hrefFor(wine, "en"),
    }),
  };
}

export default async function SheetPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const wine = getWineBySlug(await getWines(), locale, slug);
  if (!wine) notFound();
  return <Sheet wine={wine} vineyardsData={await getVineyards()} />;
}

function Sheet({ wine, vineyardsData }: { wine: Wine; vineyardsData: Vineyard[] }) {
  const t = useTranslations("sheet");
  const wt = useTranslations("wine");
  const locale = useLocale();
  const w = localizeWine(wine, locale);

  const vineyards = (wine.vineyardIds ?? [])
    .map((id) => vineyardsData.find((v) => v.id === id))
    .map((v) => (v ? pickText(locale, v.name_el, v.name_en) : null))
    .filter(Boolean)
    .join(" / ");

  const rows: [string, string][] = [
    [wt("spec.variety"), w.varieties.join(", ")],
    wine.appellation ? ([wt("spec.appellation"), wine.appellation] as [string, string]) : null,
    vineyards ? ([wt("spec.vineyard"), vineyards] as [string, string]) : null,
    w.ageing ? ([wt("spec.ageing"), w.ageing] as [string, string]) : null,
    wine.abv != null ? ([wt("spec.abv"), `${wine.abv}% vol`] as [string, string]) : null,
    wine.servingTemp ? ([wt("spec.serving"), `${wine.servingTemp} °C`] as [string, string]) : null,
    wine.vintage ? ([wt("spec.vintage"), wine.vintage] as [string, string]) : null,
    wine.bottles != null ? ([wt("spec.bottles"), wt("bottlesBadge", { count: wine.bottles })] as [string, string]) : null,
    wine.organic ? ([wt("spec.organic"), wt("spec.organicValue")] as [string, string]) : null,
    [wt("pairsWith"), w.pairing],
  ].filter((r): r is [string, string] => r !== null);

  return (
    <article className="mx-auto w-full max-w-[820px] px-6 py-10 print:py-0 print:px-0 print:max-w-none">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8 print:hidden">
        <Link
          href={{ pathname: "/wines/[slug]", params: { slug: wineSlug(wine, locale) } }}
          className="text-sm text-[var(--color-gold-ink)] underline underline-offset-4"
        >
          ← {t("back")}
        </Link>
        <PrintButton label={t("print")} />
      </div>

      <header className="flex flex-wrap items-start justify-between gap-6 border-b border-[var(--color-gold)] pb-5">
        <div>
          <p className="text-xs tracking-[0.12em] uppercase text-[var(--color-gold-ink)] font-medium">
            {t("title")} · {pick(SITE.name, locale)}
          </p>
          <h1 className="text-4xl mt-2">{w.name}</h1>
          <p className="mt-1 text-[var(--color-text-muted)]">
            {[wine.appellation, w.typeLabel].filter(Boolean).join(" · ")}
          </p>
        </div>
        <Image src="/images/brand/logo-gold.png" alt="" width={140} height={75} className="h-[75px] w-auto" />
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-[1fr_160px] gap-8 mt-6 print:grid-cols-[1fr_140px]">
        <div>
          <p className="text-[17px] leading-relaxed">{w.answer}</p>
          <dl className="mt-6">
            {rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-1 sm:gap-4 border-t border-[#e7dfd1] py-2.5 break-inside-avoid">
                <dt className="text-xs tracking-[0.08em] uppercase text-[var(--color-gold-ink)] font-medium pt-0.5">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Image src={wine.image} alt={w.imageAlt} width={171} height={450} className="h-[260px] sm:h-[330px] w-auto justify-self-center order-first sm:order-none" />
      </div>

      <footer className="mt-10 pt-5 border-t border-[#e7dfd1] text-sm">
        <p className="font-medium">{t("producer")}: {pick(SITE.legalName, locale)} · {pick(SITE.name, locale)}</p>
        <p>{formatAddress(locale)} · {SITE.phones.map((p) => p.display).join(" · ")} · {SITE.email}</p>
        <p className="text-[var(--color-text-muted)]">{SITE.url}</p>
      </footer>
    </article>
  );
}
