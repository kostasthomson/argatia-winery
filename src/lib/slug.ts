/**
 * Slug helpers. Pure functions (no Firebase), safe for client and server.
 * Greek is transliterated to latin so URLs stay readable and shareable.
 */

const DIGRAPHS: [RegExp, string][] = [
  [/ου/g, "ou"], [/αυ/g, "av"], [/ευ/g, "ev"], [/γγ/g, "ng"], [/γκ/g, "gk"],
  [/μπ/g, "b"], [/ντ/g, "nt"], [/τσ/g, "ts"], [/τζ/g, "tz"],
];
const LETTERS: Record<string, string> = {
  α: "a", β: "v", γ: "g", δ: "d", ε: "e", ζ: "z", η: "i", θ: "th", ι: "i", κ: "k",
  λ: "l", μ: "m", ν: "n", ξ: "x", ο: "o", π: "p", ρ: "r", σ: "s", ς: "s", τ: "t",
  υ: "y", φ: "f", χ: "ch", ψ: "ps", ω: "o",
};

export const SLUG_MAX = 80;
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** "Βράβευση για το Νάουσα 2019!" → "vravefsi-gia-to-naousa-2019" */
export function slugify(input: string): string {
  let s = input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, ""); // strip accents (ά → α)
  for (const [re, to] of DIGRAPHS) s = s.replace(re, to);
  s = s.replace(/[α-ω]/g, (c) => LETTERS[c] ?? "");
  s = s
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (s.length > SLUG_MAX) s = s.slice(0, SLUG_MAX).replace(/-+[^-]*$/, "") || s.slice(0, SLUG_MAX);
  return s;
}

export const isValidSlug = (s: string) => s.length > 0 && s.length <= SLUG_MAX && SLUG_RE.test(s);
