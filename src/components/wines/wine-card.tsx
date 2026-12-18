import Image from "next/image";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { localizeWine, wineSlug } from "@/lib/wines";
import type { Wine } from "@/types/wine";

interface WineCardProps {
  wine: Wine;
  /** Compact variant for the "Also try" strip (no blurb, no CTA) */
  compact?: boolean;
}

/** Wine card: the whole card is one link to the wine page. */
export default function WineCard({ wine, compact = false }: WineCardProps) {
  const t = useTranslations("wine");
  const locale = useLocale();
  const w = localizeWine(wine, locale);
  const badge = wine.appellation
    ? wine.appellation
    : wine.bottles
      ? t("bottlesBadge", { count: wine.bottles })
      : null;

  return (
    <Link
      href={{ pathname: "/wines/[slug]", params: { slug: wineSlug(wine, locale) } }}
      data-wine-id={wine.id}
      className="wine-card group relative flex flex-col bg-white border border-[#e7dfd1] no-underline text-[var(--color-dark)] transition-[transform,box-shadow,opacity] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(60,40,20,0.12)]"
    >
      {badge && (
        <span
          className={`absolute top-3 left-3 z-10 text-[11.5px] px-2.5 py-1 text-white ${wine.appellation ? "bg-[var(--color-dark)]" : "bg-[var(--color-wine-red)]"}`}
        >
          {badge}
        </span>
      )}
      <div
        className={`grid place-items-center bg-gradient-to-b from-[#f3eee6] to-white ${compact ? "h-[190px]" : "h-[240px]"}`}
      >
        <Image
          src={wine.image}
          alt={w.imageAlt}
          width={120}
          height={300}
          sizes="120px"
          className={`w-auto transition-transform duration-500 group-hover:scale-105 ${compact ? "h-[160px]" : "h-[205px]"}`}
        />
      </div>
      <div className="flex flex-col flex-1 px-[18px] pt-[18px] pb-[22px]">
        <small className="text-[11.5px] tracking-[0.06em] uppercase text-[var(--color-gold-ink)] font-medium">
          {w.typeLabel}
          {!compact && ` · ${w.varieties.join(", ")}`}
        </small>
        <h3 className="text-[23px] my-1.5">{w.name}</h3>
        {!compact && (
          <>
            <p className="m-0 text-[14px] text-[var(--color-text-muted)]">{w.blurb}</p>
            <span className="mt-auto pt-3 text-[13px] text-[var(--color-gold-ink)]">
              {t("viewWine")} →
            </span>
          </>
        )}
      </div>
    </Link>
  );
}
