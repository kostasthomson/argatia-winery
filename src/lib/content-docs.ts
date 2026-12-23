/**
 * Managed content: Firestore document → typed item, plus the bundled items used
 * until the owner saves for the first time. Pure (no Firebase), so both the
 * public pages (content-server.ts) and the admin panel (content-admin.ts) use it.
 *
 * Every field is checked: a half-filled form must never crash a public page.
 */
import vineyardsData from "@/data/vineyards.json";
import experiencesData from "@/data/experiences.json";
import teamData from "@/data/team.json";
import { isAllowedImage } from "@/lib/image-hosts";
import { staticWines } from "@/lib/wines";
import type { Experience } from "@/types/experience";
import type { TeamMember } from "@/types/team";
import type { Vineyard } from "@/types/vineyard";
import type { Wine, WineProfile } from "@/types/wine";

export interface Managed {
  id: string;
  order: number;
  published?: boolean;
}

type Raw = Record<string, unknown>;

const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback);
const strOrNull = (v: unknown) => (typeof v === "string" && v.trim() ? v : null);
const num = (v: unknown, fallback: number) => (typeof v === "number" && Number.isFinite(v) ? v : fallback);
const numOrNull = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const image = (v: unknown) => (typeof v === "string" && isAllowedImage(v) ? v : null);

const base = (id: string, d: Raw) => ({
  id,
  order: num(d.order, 99),
  published: d.published !== false,
});

function profile(v: unknown): WineProfile | null {
  if (!v || typeof v !== "object") return null;
  const p = v as Raw;
  const axis = (x: unknown) => Math.min(100, Math.max(0, num(x, 0)));
  return { body: axis(p.body), acidity: axis(p.acidity), tannin: axis(p.tannin), fruit: axis(p.fruit) };
}

export function toWine(id: string, d: Raw): Wine {
  const types: Wine["type"][] = ["red", "white", "rose", "special"];
  return {
    ...base(id, d),
    slug_el: str(d.slug_el, id),
    slug_en: str(d.slug_en, id),
    name_el: str(d.name_el, id),
    name_en: str(d.name_en),
    type: types.find((t) => t === d.type) ?? "red",
    typeLabel_el: str(d.typeLabel_el),
    typeLabel_en: str(d.typeLabel_en),
    appellation: strOrNull(d.appellation),
    organic: d.organic !== false,
    varieties_el: strings(d.varieties_el),
    varieties_en: strings(d.varieties_en),
    blurb_el: str(d.blurb_el),
    blurb_en: str(d.blurb_en),
    answer_el: str(d.answer_el),
    answer_en: str(d.answer_en),
    pairing_el: str(d.pairing_el),
    pairing_en: str(d.pairing_en),
    pairingTags: strings(d.pairingTags),
    vineyardIds: strings(d.vineyardIds).length ? strings(d.vineyardIds) : null,
    abv: numOrNull(d.abv),
    ageing_el: strOrNull(d.ageing_el),
    ageing_en: strOrNull(d.ageing_en),
    servingTemp: strOrNull(d.servingTemp),
    bottles: numOrNull(d.bottles),
    vintage: strOrNull(d.vintage),
    profile: profile(d.profile),
    image: image(d.image) ?? "/images/brand/logo-gold.png",
    imageAlt_el: str(d.imageAlt_el),
    imageAlt_en: str(d.imageAlt_en),
    lifestyleImage: image(d.lifestyleImage),
    lifestyleAlt_el: strOrNull(d.lifestyleAlt_el),
    lifestyleAlt_en: strOrNull(d.lifestyleAlt_en),
    faq: (Array.isArray(d.faq) ? (d.faq as Raw[]) : [])
      .map((f) => ({ q_el: str(f?.q_el), q_en: str(f?.q_en), a_el: str(f?.a_el), a_en: str(f?.a_en) }))
      .filter((f) => f.q_el && f.a_el),
  };
}

export function toVineyard(id: string, d: Raw): Vineyard {
  const p = d.mapPoint as Raw | null | undefined;
  const c = Array.isArray(d.coordinates) ? d.coordinates : [];
  return {
    ...base(id, d),
    name_el: str(d.name_el, id),
    name_en: str(d.name_en),
    location_el: str(d.location_el),
    location_en: str(d.location_en),
    elevationM: num(d.elevationM, 0),
    established: numOrNull(d.established),
    soil_el: str(d.soil_el),
    soil_en: str(d.soil_en),
    varieties_el: strings(d.varieties_el),
    varieties_en: strings(d.varieties_en),
    rootstock: strings(d.rootstock),
    description_el: str(d.description_el),
    description_en: str(d.description_en),
    coordinates:
      numOrNull(c[0]) !== null && numOrNull(c[1]) !== null ? [c[0] as number, c[1] as number] : null,
    anchor: str(d.anchor, id),
    mapPoint: p ? { x: num(p.x, 310), y: num(p.y, 350), r: num(p.r, 54) } : null,
    photo: image(d.photo),
  };
}

export function toExperience(id: string, d: Raw): Experience {
  return {
    ...base(id, d),
    title_el: str(d.title_el, id),
    title_en: str(d.title_en),
    text_el: str(d.text_el),
    text_en: str(d.text_en),
    cta_el: str(d.cta_el),
    cta_en: str(d.cta_en),
    price: strOrNull(d.price),
    duration_el: strOrNull(d.duration_el),
    duration_en: strOrNull(d.duration_en),
  };
}

export function toTeamMember(id: string, d: Raw): TeamMember {
  return {
    ...base(id, d),
    name_el: str(d.name_el, id),
    name_en: str(d.name_en),
    role_el: str(d.role_el),
    role_en: str(d.role_en),
    bio_el: str(d.bio_el),
    bio_en: str(d.bio_en),
    photo: image(d.photo),
    photoAlt_el: str(d.photoAlt_el),
    photoAlt_en: str(d.photoAlt_en),
  };
}

export const sortByOrder = <T extends Managed>(list: T[]): T[] =>
  list.slice().sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));

interface ContentType<T extends Managed> {
  /** Firestore collection name; also the flag name in settings/content */
  name: string;
  parse: (id: string, data: Raw) => T;
  bundled: T[];
}

const bundle = <T extends Managed>(rows: unknown[], parse: (id: string, d: Raw) => T) =>
  sortByOrder((rows as (Raw & { id: string })[]).map((r) => parse(r.id, r)));

export const WINES: ContentType<Wine> = { name: "wines", parse: toWine, bundled: bundle(staticWines, toWine) };
export const VINEYARDS: ContentType<Vineyard> = {
  name: "vineyards",
  parse: toVineyard,
  bundled: bundle(vineyardsData, toVineyard),
};
export const EXPERIENCES: ContentType<Experience> = {
  name: "experiences",
  parse: toExperience,
  bundled: bundle(experiencesData, toExperience),
};
export const TEAM: ContentType<TeamMember> = {
  name: "team",
  parse: toTeamMember,
  bundled: bundle(teamData, toTeamMember),
};

export type { ContentType };

/** Text for the page language; an empty English field shows the Greek one. */
export const pickText = (locale: string, el: string, en: string | null | undefined) =>
  locale === "el" ? el : en?.trim() ? en : el;

export const pickList = (locale: string, el: string[], en: string[]) =>
  locale === "el" || en.length === 0 ? el : en;
