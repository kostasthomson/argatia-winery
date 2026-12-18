import { useTranslations, useLocale } from "next-intl";
import { SITE, pick } from "@/lib/site";

/**
 * Quick-facts band: server-rendered <dl>. The same facts feed the Winery JSON-LD
 * (foundingDate, elevation range) through src/lib/site.ts.
 */
export default function QuickFacts() {
  const t = useTranslations("quickFacts");
  const locale = useLocale();

  const facts = [
    { v: String(SITE.foundingYear), l: t("founded", { legalName: pick(SITE.legalName, locale) }) },
    { v: t("organicValue"), l: t("organic") },
    { v: t("vineyardsValue"), l: t("vineyards") },
    { v: t("elevationValue", SITE.vineyardElevationM), l: t("elevation") },
    { v: t("pdoValue"), l: t("pdo") },
  ];

  return (
    <section aria-label={t("label")} className="bg-[#231f1c] text-[#efe7da]">
      <dl className="mx-auto max-w-[1160px] grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))]">
        {facts.map((f) => (
          <div key={f.l} className="px-5 py-[22px] border-r border-[#3a332d] last:border-r-0">
            <dt className="font-serif-display text-[30px] leading-[1.1] text-[#e2c48b]">{f.v}</dt>
            <dd className="mt-1 text-[13.5px] text-[#d8cdbc]">{f.l}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
