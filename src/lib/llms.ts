import type { Vineyard } from "@/types/vineyard";
import { SITE, SITE_URL, formatAddress, mapsDirectionsUrl } from "@/lib/site";
import { localizedPath } from "@/lib/seo";
import { wineSlug } from "@/lib/wines";
import type { Wine } from "@/types/wine";

const url = (path: string) => `${SITE_URL}${path}`;
const winePath = (l: "el" | "en", slug: string) =>
  localizedPath(l, { pathname: "/wines/[slug]", params: { slug } });

const keyPages = () => [
  ["Home / Αρχική", url(localizedPath("en", "/")), url(localizedPath("el", "/"))],
  ["Winery / Το Οινοποιείο", url(localizedPath("en", "/about")), url(localizedPath("el", "/about"))],
  ["Vineyards / Αμπελώνες", url(localizedPath("en", "/vineyards")), url(localizedPath("el", "/vineyards"))],
  ["Wines / Κρασιά", url(localizedPath("en", "/wines")), url(localizedPath("el", "/wines"))],
  ["Visit & tasting / Επίσκεψη", url(localizedPath("en", "/visit")), url(localizedPath("el", "/visit"))],
  ["News / Νέα", url(localizedPath("en", "/news")), url(localizedPath("el", "/news"))],
  ["Contact & visit / Επικοινωνία", url(localizedPath("en", "/contact")), url(localizedPath("el", "/contact"))],
];

const summary = `> Argatia (Αργατία) is a small family-run organic winery in Rodochori, Naoussa, Macedonia, Greece, founded in ${SITE.foundingYear} (company: ${SITE.legalName.en}). Greek grape varieties only, vineyards certified organic by DIO, wines from Xinomavro (PDO Naoussa), Negoska, Malagousia, Assyrtiko and Mavrodafni. Visitors are welcome at the winery.
> Η Αργατία είναι οικογενειακό βιολογικό οινοποιείο στο Ροδοχώρι Νάουσας, από το ${SITE.foundingYear}, με αποκλειστικά ελληνικές ποικιλίες.`;

/** The English half falls back to Greek, field by field (as on the pages). */
function fillEnglish<T extends object>(item: T): T {
  const out = { ...item } as Record<string, unknown>;
  for (const key of Object.keys(out)) {
    if (!key.endsWith("_en")) continue;
    const v = out[key];
    if (!v || (Array.isArray(v) && v.length === 0)) out[key] = out[key.replace(/_en$/, "_el")];
  }
  return out as T;
}

/** /llms.txt: short index for AI assistants. */
export function buildLlmsTxt(wines: Wine[]): string {
  const lines = [`# Argatia Winery · Αργατία Οινοποιείο`, "", summary, "", "## Key pages", ""];
  for (const [name, en, el] of keyPages()) lines.push(`- ${name}: [EN](${en}) · [EL](${el})`);
  lines.push("", "## Wines / Κρασιά", "");
  for (const w of wines.map(fillEnglish)) {
    lines.push(`- ${w.name_en} / ${w.name_el}: [EN](${url(winePath("en", wineSlug(w, "en")))}) · [EL](${url(winePath("el", wineSlug(w, "el")))})`);
  }
  lines.push("", "## Optional", "", `- Full details in one file: ${url("/llms-full.txt")}`, `- Sitemap: ${url("/sitemap.xml")}`, "");
  return lines.join("\n");
}

/** /llms-full.txt: all key facts in Markdown, both languages. */
export function buildLlmsFullTxt(wines: Wine[], vineyardsData: Vineyard[]): string {
  const { hours, geo } = SITE;
  const heights = vineyardsData.map((v) => v.elevationM);
  const phones = SITE.phones.map((p) => p.display).join(", ");
  const out: string[] = [
    `# Argatia Winery · Αργατία Οινοποιείο`, "", summary, "",
    "## Visit / Επίσκεψη", "",
    `- Address: ${formatAddress("en")}, ${SITE.address.region.en}, Greece / Διεύθυνση: ${formatAddress("el")}, ${SITE.address.region.el}`,
    `- Coordinates: ${geo.latitude}, ${geo.longitude} (winery at ${SITE.elevationM} m altitude)`,
    `- Opening hours: Saturday–Sunday ${hours.opens}–${hours.closes}; Monday–Friday by appointment / Σάββατο–Κυριακή ${hours.opens}–${hours.closes}· Δευτέρα–Παρασκευή κατόπιν ραντεβού`,
    `- Phone: ${phones}`,
    `- Email: ${SITE.email}`,
    `- Directions: ${mapsDirectionsUrl}`,
    `- Facebook: ${SITE.social.facebook}`,
    "",
    "## Facts / Στοιχεία", "",
    `- Founded ${SITE.foundingYear} (company ${SITE.legalName.en}, trading as Argatia). Second generation (Christoforos, winemaker; Konstantinos, marketing and sales) leads the winery today.`,
    `- Organic farming certified by DIO since planting. Greek varieties only.`,
    `- ${heights.length ? `Vineyards between ${Math.min(...heights)} and ${Math.max(...heights)} m; the` : "The"} winery building is at ${SITE.elevationM} m.`,
    `- "Argatia" (Αργατία) is an institution of Pontic agricultural society: people cooperating toward a common goal.`,
    "",
    "## Vineyards / Αμπελώνες", "",
  ];
  for (const v of vineyardsData.map(fillEnglish)) {
    out.push(`### ${v.name_en} / ${v.name_el}`, "",
      `- Location: ${v.location_en} / ${v.location_el}`,
      `- Altitude: ${v.elevationM} m${v.established ? ` · planted ${v.established}` : ""}`,
      `- Soil: ${v.soil_en}`,
      `- Varieties: ${v.varieties_en.join(", ")}`,
      "", v.description_en, "", v.description_el, "");
  }
  out.push("## Wines / Κρασιά", "");
  for (const w of wines.map(fillEnglish)) {
    out.push(`### ${w.name_en} / ${w.name_el}`, "",
      `- Type: ${w.typeLabel_en} / ${w.typeLabel_el}`,
      ...(w.appellation ? [`- Appellation: ${w.appellation}`] : []),
      `- Varieties: ${w.varieties_en.join(", ")} / ${w.varieties_el.join(", ")}`,
      ...(w.ageing_en ? [`- Ageing: ${w.ageing_en}`] : []),
      ...(w.bottles ? [`- Bottles produced: ${w.bottles}`] : []),
      ...(w.abv != null ? [`- Alcohol: ${w.abv}% vol`] : []),
      `- Food pairing: ${w.pairing_en} / ${w.pairing_el}`,
      `- Page: ${url(winePath("en", w.slug_en))} · ${url(winePath("el", w.slug_el))}`,
      "", w.answer_en, "", w.answer_el, "");
    for (const f of w.faq.map(fillEnglish)) out.push(`**${f.q_en}** ${f.a_en}`, "", `**${f.q_el}** ${f.a_el}`, "");
  }
  out.push("## Key pages", "");
  for (const [name, en, el] of keyPages()) out.push(`- ${name}: ${en} · ${el}`);
  out.push("");
  return out.join("\n");
}
