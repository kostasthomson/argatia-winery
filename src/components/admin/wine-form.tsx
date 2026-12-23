"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import vineyardsData from "@/data/vineyards.json";
import { saveWine, wineExists } from "@/lib/wines-admin";
import { uploadWineImage } from "@/lib/storage";
import { validateImageFile } from "@/lib/validation";
import { SLUG_RE, slugify } from "@/lib/slug";
import type { Wine, WineFaq, WineProfile } from "@/types/wine";

/** Pairing-finder tags (labels live in messages finder.tags.*). */
const PAIRING_TAGS: [string, string][] = [
  ["game", "Κυνήγι"],
  ["grill", "Κρέατα στη σχάρα"],
  ["stew", "Μαγειρευτά"],
  ["cheese-pie", "Τυρόπιτα"],
  ["fish", "Ψάρι, θαλασσινά"],
  ["poultry", "Πουλερικά"],
  ["pasta-red", "Ζυμαρικά με κόκκινη σάλτσα"],
  ["summer", "Καλοκαιρινό τραπέζι"],
];
const TYPES: [Wine["type"], string][] = [
  ["red", "Ερυθρός"],
  ["white", "Λευκός"],
  ["rose", "Ροζέ"],
  ["special", "Ειδική επιλογή"],
];
const AXES: [keyof WineProfile, string][] = [
  ["body", "Σώμα"],
  ["acidity", "Οξύτητα"],
  ["tannin", "Τανίνες"],
  ["fruit", "Φρούτο"],
];

const EMPTY: Wine = {
  id: "",
  slug_el: "",
  slug_en: "",
  name_el: "",
  name_en: "",
  type: "red",
  typeLabel_el: "",
  typeLabel_en: "",
  appellation: null,
  organic: true,
  varieties_el: [],
  varieties_en: [],
  blurb_el: "",
  blurb_en: "",
  answer_el: "",
  answer_en: "",
  pairing_el: "",
  pairing_en: "",
  pairingTags: [],
  vineyardIds: null,
  abv: null,
  ageing_el: null,
  ageing_en: null,
  servingTemp: null,
  bottles: null,
  vintage: null,
  profile: null,
  image: "",
  imageAlt_el: "",
  imageAlt_en: "",
  lifestyleImage: null,
  lifestyleAlt_el: null,
  lifestyleAlt_en: null,
  faq: [],
  order: 10,
  published: false,
};

const list = (v: string) => v.split(",").map((x) => x.trim()).filter(Boolean);
const orNull = (v: string) => (v.trim() === "" ? null : v.trim());
const numOrNull = (v: string) => (v.trim() === "" || Number.isNaN(Number(v)) ? null : Number(v));

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="form-label">{label}</span>
      {children}
      {hint && <span className="block text-xs text-gray-400 mt-1">{hint}</span>}
    </label>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-5 bg-white border border-gray-200 rounded-xl p-6">
      <legend className="text-lg font-light px-2" style={{ fontFamily: "var(--font-serif)" }}>
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

const Two = ({ children }: { children: React.ReactNode }) => (
  <div className="grid sm:grid-cols-2 gap-5">{children}</div>
);

/** Create / edit a wine. Every field the public wine page shows is editable here. */
export default function WineForm({ wine }: { wine?: Wine }) {
  const router = useRouter();
  const isEdit = Boolean(wine);
  const [w, setW] = useState<Wine>(wine ?? EMPTY);
  // Comma-separated text for list fields
  const [varEl, setVarEl] = useState((wine?.varieties_el ?? []).join(", "));
  const [varEn, setVarEn] = useState((wine?.varieties_en ?? []).join(", "));
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [busy, setBusy] = useState<"" | "saving" | "bottle" | "life">("");
  const [error, setError] = useState("");

  const set = <K extends keyof Wine>(k: K, v: Wine[K]) => setW((p) => ({ ...p, [k]: v }));

  function onNameEl(v: string) {
    setW((p) => {
      const next = { ...p, name_el: v };
      if (!slugTouched) {
        const s = slugify(p.name_en || v);
        next.slug_el = s;
        if (!p.name_en) next.slug_en = s;
        if (!isEdit) next.id = s;
      }
      return next;
    });
  }
  function onNameEn(v: string) {
    setW((p) => {
      const next = { ...p, name_en: v };
      if (!slugTouched) {
        const s = slugify(v || p.name_el);
        next.slug_en = s;
        next.slug_el = s;
        if (!isEdit) next.id = s;
      }
      return next;
    });
  }

  async function upload(file: File | undefined, which: "bottle" | "life") {
    if (!file) return;
    const problem = validateImageFile(file);
    if (problem) return setError(problem);
    setError("");
    setBusy(which);
    try {
      const url = await uploadWineImage(file);
      if (which === "bottle") set("image", url);
      else set("lifestyleImage", url);
    } catch {
      setError("Η μεταφόρτωση απέτυχε. Δοκιμάστε ξανά ή επικολλήστε διεύθυνση εικόνας.");
    } finally {
      setBusy("");
    }
  }

  function setFaq(i: number, patch: Partial<WineFaq>) {
    set("faq", w.faq.map((f, j) => (j === i ? { ...f, ...patch } : f)));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const id = w.id.trim();
    if (!SLUG_RE.test(id)) return setError("Ο κωδικός (id) πρέπει να έχει μόνο λατινικά πεζά, αριθμούς και παύλες.");
    if (!w.name_el.trim()) return setError("Το όνομα (Ελληνικά) είναι υποχρεωτικό.");
    if (!SLUG_RE.test(w.slug_el) || !SLUG_RE.test(w.slug_en))
      return setError("Τα slug πρέπει να έχουν μόνο λατινικά πεζά, αριθμούς και παύλες.");
    if (!w.image.trim()) return setError("Η φωτογραφία της φιάλης είναι υποχρεωτική.");
    if (!w.imageAlt_el.trim()) return setError("Το εναλλακτικό κείμενο της φιάλης (Ελληνικά) είναι υποχρεωτικό.");

    setBusy("saving");
    try {
      if (!isEdit && (await wineExists(id))) {
        setBusy("");
        return setError("Υπάρχει ήδη κρασί με αυτό το id.");
      }
      const out: Wine = {
        ...w,
        id,
        name_en: w.name_en.trim() || w.name_el.trim(),
        typeLabel_en: w.typeLabel_en.trim() || w.typeLabel_el.trim(),
        varieties_el: list(varEl),
        varieties_en: list(varEn).length ? list(varEn) : list(varEl),
        imageAlt_en: w.imageAlt_en.trim() || w.imageAlt_el.trim(),
        vineyardIds: w.vineyardIds && w.vineyardIds.length ? w.vineyardIds : null,
        lifestyleImage: orNull(w.lifestyleImage ?? ""),
        faq: w.faq.filter((f) => f.q_el.trim() && f.a_el.trim()),
        published: Boolean(w.published),
      };
      await saveWine(out);
      router.push("/admin/wines");
    } catch {
      setError("Η αποθήκευση απέτυχε. Ελέγξτε τη σύνδεση και ξαναδοκιμάστε.");
      setBusy("");
    }
  }

  const input = "form-input";

  return (
    <form onSubmit={onSubmit} className="space-y-8" noValidate>
      {error && (
        <p role="alert" className="form-error bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          {error}
        </p>
      )}

      <Section title="Βασικά στοιχεία">
        <Two>
          <Field label="Όνομα (Ελληνικά) *">
            <input className={input} value={w.name_el} onChange={(e) => onNameEl(e.target.value)} />
          </Field>
          <Field label="Όνομα (English)" hint="Αν μείνει κενό, χρησιμοποιείται το ελληνικό.">
            <input className={input} value={w.name_en} onChange={(e) => onNameEn(e.target.value)} />
          </Field>
          <Field label="Είδος">
            <select className={input} value={w.type} onChange={(e) => set("type", e.target.value as Wine["type"])}>
              {TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </Field>
          <Field label="Ονομασία (π.χ. ΠΟΠ Νάουσα)" hint="Κενό αν δεν υπάρχει.">
            <input className={input} value={w.appellation ?? ""} onChange={(e) => set("appellation", orNull(e.target.value))} />
          </Field>
          <Field label="Περιγραφή είδους (Ελληνικά)" hint="π.χ. Ερυθρός ξηρός">
            <input className={input} value={w.typeLabel_el} onChange={(e) => set("typeLabel_el", e.target.value)} />
          </Field>
          <Field label="Περιγραφή είδους (English)">
            <input className={input} value={w.typeLabel_en} onChange={(e) => set("typeLabel_en", e.target.value)} />
          </Field>
          <Field label="Ποικιλίες (Ελληνικά)" hint="Χωρισμένες με κόμμα">
            <input className={input} value={varEl} onChange={(e) => setVarEl(e.target.value)} />
          </Field>
          <Field label="Ποικιλίες (English)" hint="Χωρισμένες με κόμμα">
            <input className={input} value={varEn} onChange={(e) => setVarEn(e.target.value)} />
          </Field>
        </Two>
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={w.organic} onChange={(e) => set("organic", e.target.checked)} />
            Βιολογικό
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={Boolean(w.published)} onChange={(e) => set("published", e.target.checked)} />
            Δημοσιευμένο στον ιστότοπο
          </label>
        </div>
      </Section>

      <Section title="Διευθύνσεις (URL) και σειρά">
        <Two>
          <Field label="Slug Ελληνικά" hint="/el/krasia/…">
            <input className={input} value={w.slug_el} onChange={(e) => { setSlugTouched(true); set("slug_el", e.target.value); }} />
          </Field>
          <Field label="Slug English" hint="/en/wines/…">
            <input className={input} value={w.slug_en} onChange={(e) => { setSlugTouched(true); set("slug_en", e.target.value); }} />
          </Field>
          <Field label="Κωδικός (id)" hint={isEdit ? "Δεν αλλάζει μετά τη δημιουργία." : "Λατινικά, μοναδικός."}>
            <input className={input} value={w.id} disabled={isEdit} onChange={(e) => set("id", e.target.value)} />
          </Field>
          <Field label="Σειρά εμφάνισης" hint="Μικρότερος αριθμός = πρώτο.">
            <input className={input} type="number" value={w.order} onChange={(e) => set("order", Number(e.target.value) || 0)} />
          </Field>
        </Two>
      </Section>

      <Section title="Κείμενα">
        <Two>
          <Field label="Σύντομη περιγραφή κάρτας (Ελληνικά)">
            <textarea className={input} rows={2} value={w.blurb_el} onChange={(e) => set("blurb_el", e.target.value)} />
          </Field>
          <Field label="Σύντομη περιγραφή κάρτας (English)">
            <textarea className={input} rows={2} value={w.blurb_en} onChange={(e) => set("blurb_en", e.target.value)} />
          </Field>
          <Field label="Κύρια παράγραφος σελίδας (Ελληνικά)" hint="Η πρώτη παράγραφος της σελίδας του κρασιού. Απαντά στο «τι είναι αυτό το κρασί».">
            <textarea className={input} rows={5} value={w.answer_el} onChange={(e) => set("answer_el", e.target.value)} />
          </Field>
          <Field label="Κύρια παράγραφος σελίδας (English)">
            <textarea className={input} rows={5} value={w.answer_en} onChange={(e) => set("answer_en", e.target.value)} />
          </Field>
          <Field label="Με τι ταιριάζει (Ελληνικά)">
            <textarea className={input} rows={2} value={w.pairing_el} onChange={(e) => set("pairing_el", e.target.value)} />
          </Field>
          <Field label="Με τι ταιριάζει (English)">
            <textarea className={input} rows={2} value={w.pairing_en} onChange={(e) => set("pairing_en", e.target.value)} />
          </Field>
          <Field label="Ωρίμανση (Ελληνικά)" hint="Προαιρετικό">
            <input className={input} value={w.ageing_el ?? ""} onChange={(e) => set("ageing_el", orNull(e.target.value))} />
          </Field>
          <Field label="Ωρίμανση (English)" hint="Προαιρετικό">
            <input className={input} value={w.ageing_en ?? ""} onChange={(e) => set("ageing_en", orNull(e.target.value))} />
          </Field>
        </Two>
        <div>
          <span className="form-label">Ετικέτες για τον «Βρείτε κρασί για το φαγητό σας»</span>
          <div className="flex flex-wrap gap-x-6 gap-y-2 mt-1">
            {PAIRING_TAGS.map(([tag, label]) => (
              <label key={tag} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={w.pairingTags.includes(tag)}
                  onChange={(e) =>
                    set("pairingTags", e.target.checked ? [...w.pairingTags, tag] : w.pairingTags.filter((t) => t !== tag))
                  }
                />
                {label}
              </label>
            ))}
          </div>
        </div>
      </Section>

      <Section title="Τεχνικά στοιχεία">
        <Two>
          <Field label="Αλκοόλ (% vol)" hint="Κενό αν δεν είναι επιβεβαιωμένο.">
            <input className={input} inputMode="decimal" value={w.abv ?? ""} onChange={(e) => set("abv", numOrNull(e.target.value))} />
          </Field>
          <Field label="Θερμοκρασία σερβιρίσματος (°C)" hint="π.χ. 8–10">
            <input className={input} value={w.servingTemp ?? ""} onChange={(e) => set("servingTemp", orNull(e.target.value))} />
          </Field>
          <Field label="Εσοδεία (χρονιά)">
            <input className={input} value={w.vintage ?? ""} onChange={(e) => set("vintage", orNull(e.target.value))} />
          </Field>
          <Field label="Φιάλες παραγωγής" hint="Μόνο για περιορισμένες κυκλοφορίες.">
            <input className={input} inputMode="numeric" value={w.bottles ?? ""} onChange={(e) => set("bottles", numOrNull(e.target.value))} />
          </Field>
        </Two>
        <div>
          <span className="form-label">Αμπελώνες</span>
          <div className="flex flex-wrap gap-x-6 gap-y-2 mt-1">
            {vineyardsData.map((v) => (
              <label key={v.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={(w.vineyardIds ?? []).includes(v.id)}
                  onChange={(e) => {
                    const cur = w.vineyardIds ?? [];
                    set("vineyardIds", e.target.checked ? [...cur, v.id] : cur.filter((x) => x !== v.id));
                  }}
                />
                {v.name_el}
              </label>
            ))}
          </div>
        </div>
      </Section>

      <Section title="Προφίλ γεύσης">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={Boolean(w.profile)}
            onChange={(e) => set("profile", e.target.checked ? { body: 50, acidity: 50, tannin: 50, fruit: 50 } : null)}
          />
          Εμφάνιση προφίλ γεύσης στη σελίδα του κρασιού
        </label>
        {w.profile && (
          <div className="space-y-3">
            <p className="text-xs text-gray-400">Τιμές 0–100, όπως τις δίνει ο οινολόγος.</p>
            {AXES.map(([k, label]) => (
              <div key={k} className="grid grid-cols-[110px_1fr_56px] gap-3 items-center text-sm">
                <span>{label}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={w.profile![k]}
                  aria-label={label}
                  onChange={(e) => set("profile", { ...w.profile!, [k]: Number(e.target.value) })}
                />
                <span className="text-right tabular-nums">{w.profile![k]}</span>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title="Φωτογραφίες">
        <div className="space-y-4">
          <p className="text-sm text-gray-500">Φιάλη (διάφανο PNG ή WebP, απαραίτητη)</p>
          <div className="flex flex-wrap items-center gap-4">
            {w.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={w.image} alt="" className="h-24 w-auto bg-[#f3eee6] p-2 rounded" />
            )}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => upload(e.target.files?.[0], "bottle")} />
            {busy === "bottle" && <span className="text-sm text-gray-500">Μεταφόρτωση…</span>}
          </div>
          <Field label="ή διεύθυνση εικόνας" hint="Επικολλήστε https://… ή διαδρομή όπως /images/wines/naousa.png">
            <input className={input} value={w.image} onChange={(e) => set("image", e.target.value)} />
          </Field>
          <Two>
            <Field label="Εναλλακτικό κείμενο (Ελληνικά) *">
              <input className={input} value={w.imageAlt_el} onChange={(e) => set("imageAlt_el", e.target.value)} />
            </Field>
            <Field label="Εναλλακτικό κείμενο (English)">
              <input className={input} value={w.imageAlt_en} onChange={(e) => set("imageAlt_en", e.target.value)} />
            </Field>
          </Two>
        </div>
        <div className="space-y-4 pt-4 border-t border-gray-100">
          <p className="text-sm text-gray-500">Φωτογραφία ατμόσφαιρας (προαιρετική)</p>
          <div className="flex flex-wrap items-center gap-4">
            {w.lifestyleImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={w.lifestyleImage} alt="" className="h-24 w-auto rounded" />
            )}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => upload(e.target.files?.[0], "life")} />
            {busy === "life" && <span className="text-sm text-gray-500">Μεταφόρτωση…</span>}
            {w.lifestyleImage && (
              <button type="button" className="text-sm text-red-600 underline" onClick={() => set("lifestyleImage", null)}>
                Αφαίρεση
              </button>
            )}
          </div>
          <Field label="ή διεύθυνση εικόνας">
            <input className={input} value={w.lifestyleImage ?? ""} onChange={(e) => set("lifestyleImage", orNull(e.target.value))} />
          </Field>
          <Two>
            <Field label="Εναλλακτικό κείμενο (Ελληνικά)">
              <input className={input} value={w.lifestyleAlt_el ?? ""} onChange={(e) => set("lifestyleAlt_el", orNull(e.target.value))} />
            </Field>
            <Field label="Εναλλακτικό κείμενο (English)">
              <input className={input} value={w.lifestyleAlt_en ?? ""} onChange={(e) => set("lifestyleAlt_en", orNull(e.target.value))} />
            </Field>
          </Two>
        </div>
      </Section>

      <Section title="Συχνές ερωτήσεις του κρασιού">
        {w.faq.map((f, i) => (
          <div key={i} className="border border-gray-200 rounded-lg p-4 space-y-4">
            <Two>
              <Field label="Ερώτηση (Ελληνικά)">
                <input className={input} value={f.q_el} onChange={(e) => setFaq(i, { q_el: e.target.value })} />
              </Field>
              <Field label="Question (English)">
                <input className={input} value={f.q_en} onChange={(e) => setFaq(i, { q_en: e.target.value })} />
              </Field>
              <Field label="Απάντηση (Ελληνικά)">
                <textarea className={input} rows={3} value={f.a_el} onChange={(e) => setFaq(i, { a_el: e.target.value })} />
              </Field>
              <Field label="Answer (English)">
                <textarea className={input} rows={3} value={f.a_en} onChange={(e) => setFaq(i, { a_en: e.target.value })} />
              </Field>
            </Two>
            <button type="button" className="text-sm text-red-600 underline" onClick={() => set("faq", w.faq.filter((_, j) => j !== i))}>
              Διαγραφή ερώτησης
            </button>
          </div>
        ))}
        <button
          type="button"
          className="btn btn-outline text-sm"
          onClick={() => set("faq", [...w.faq, { q_el: "", q_en: "", a_el: "", a_en: "" }])}
        >
          + Προσθήκη ερώτησης
        </button>
      </Section>

      <div className="flex gap-3 sticky bottom-0 bg-[#f8f6f3] py-4">
        <button type="submit" className="btn btn-gold" disabled={busy !== ""}>
          {busy === "saving" ? "Αποθήκευση…" : "Αποθήκευση"}
        </button>
        <button type="button" className="btn btn-outline" onClick={() => router.push("/admin/wines")}>
          Ακύρωση
        </button>
      </div>
      <p className="text-xs text-gray-400">
        Οι αλλαγές εμφανίζονται στον δημόσιο ιστότοπο σε έως 5 λεπτά.
      </p>
    </form>
  );
}
