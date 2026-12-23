"use client";

import useSWR from "swr";
import Icon from "@/components/admin/icons";
import ItemEditor, { type Editor, type EditorConfig } from "@/components/admin/item-editor";
import { Bilingual, Choices, Field, NumberField, Section, Switch, Tags, Text } from "@/components/admin/fields";
import ImageField from "@/components/admin/image-field";
import { STORAGE_PATHS } from "@/lib/constants";
import { vineyardCrud, wineCrud } from "@/lib/content-admin";
import { SLUG_RE, slugify } from "@/lib/slug";
import type { Wine, WineFaq, WineProfile } from "@/types/wine";

type FormProps = { form: Editor<Wine> };

const TYPES: Record<Wine["type"], string> = {
  red: "Ερυθρός",
  white: "Λευκός",
  rose: "Ροζέ",
  special: "Ειδική κυκλοφορία",
};

/** Pairing-finder tags (public labels live in messages finder.tags.*). */
const PAIRING_TAGS = [
  { id: "game", label: "Κυνήγι" },
  { id: "grill", label: "Κρέατα στη σχάρα" },
  { id: "stew", label: "Μαγειρευτά" },
  { id: "cheese-pie", label: "Τυρόπιτα" },
  { id: "fish", label: "Ψάρι, θαλασσινά" },
  { id: "poultry", label: "Πουλερικά" },
  { id: "pasta-red", label: "Ζυμαρικά με κόκκινη σάλτσα" },
  { id: "summer", label: "Καλοκαιρινό τραπέζι" },
];

const AXES: [keyof WineProfile, string, string, string][] = [
  ["body", "Σώμα", "Ελαφρύ", "Γεμάτο"],
  ["acidity", "Οξύτητα", "Χαμηλή", "Υψηλή"],
  ["tannin", "Τανίνες", "Απαλές", "Έντονες"],
  ["fruit", "Φρούτο", "Διακριτικό", "Πλούσιο"],
];

/** Page address of a wine: the owner's own, or made from the name. */
const slugsOf = (w: Wine) => ({
  slug_el: w.slug_el.trim() || slugify(w.name_en || w.name_el),
  slug_en: w.slug_en.trim() || slugify(w.name_en || w.name_el),
});

function validate(w: Wine, others: Wine[]) {
  const errors: Record<string, string> = {};
  if (!w.name_el.trim()) errors.name_el = "Γράψτε το όνομα στα ελληνικά.";
  if (!w.image) errors.image = "Προσθέστε φωτογραφία της φιάλης.";
  if (w.name_el.trim()) {
    const slugs = slugsOf(w);
    for (const k of ["slug_el", "slug_en"] as const) {
      if (!SLUG_RE.test(slugs[k])) errors[k] = "Μόνο μικρά λατινικά γράμματα, αριθμοί και παύλες.";
      else if (others.some((o) => o[k] === slugs[k])) errors[k] = "Τη διεύθυνση αυτή την έχει ήδη άλλο κρασί.";
    }
  }
  return errors;
}

function VineyardChoices({ form }: FormProps) {
  const { data } = useSWR(["content", vineyardCrud.name], () => vineyardCrud.list(), { revalidateOnFocus: false });
  return (
    <Choices
      form={form}
      k="vineyardIds"
      label="Αμπελώνες προέλευσης"
      options={(data ?? []).map((v) => ({ id: v.id, label: v.name_el }))}
    />
  );
}

function TasteProfile({ form }: FormProps) {
  const profile = form.value.profile;
  return (
    <Section id="profile" title="Προφίλ γεύσης" description="Οι τιμές του οινολόγου, από 0 έως 100. Εμφανίζονται ως διάγραμμα στη σελίδα του κρασιού.">
      <Switch
        label="Εμφάνιση προφίλ γεύσης"
        checked={Boolean(profile)}
        onChange={(on) => form.set("profile", on ? { body: 50, acidity: 50, tannin: 50, fruit: 50 } : null)}
      />
      {profile &&
        AXES.map(([k, label, low, high]) => (
          <label key={k} className="block">
            <span className="adm-label !flex justify-between">
              {label}
              <output className="tabular-nums">{profile[k]}</output>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={profile[k]}
              onChange={(e) => form.set("profile", { ...profile, [k]: Number(e.target.value) })}
            />
            <span className="flex justify-between text-[13.5px] text-[var(--a-soft)]" aria-hidden="true">
              <span>{low}</span>
              <span>{high}</span>
            </span>
          </label>
        ))}
    </Section>
  );
}

function Faq({ form }: FormProps) {
  const faq = form.value.faq;
  const patch = (i: number, p: Partial<WineFaq>) =>
    form.set("faq", faq.map((f, j) => (j === i ? { ...f, ...p } : f)));
  return (
    <Section id="faq" title="Συχνές ερωτήσεις" description="Εμφανίζονται στο τέλος της σελίδας του κρασιού και στην Google.">
      {faq.map((f, i) => (
        <div key={i} className="adm-stack border-b border-[var(--a-line)] pb-5">
          <div className="adm-pair">
            {(["el", "en"] as const).map((l) => (
              <div key={l} className="grid gap-3 content-start">
                <Field label={`Ερώτηση ${i + 1}`} lang={l === "el" ? "EL" : "EN"}>
                  {(a) => <input {...a} className="adm-input" value={f[`q_${l}`]} onChange={(e) => patch(i, { [`q_${l}`]: e.target.value })} />}
                </Field>
                <Field label="Απάντηση" lang={l === "el" ? "EL" : "EN"}>
                  {(a) => <textarea {...a} className="adm-input" rows={3} value={f[`a_${l}`]} onChange={(e) => patch(i, { [`a_${l}`]: e.target.value })} />}
                </Field>
              </div>
            ))}
          </div>
          <button type="button" className="adm-btn danger justify-self-start" onClick={() => form.set("faq", faq.filter((_, j) => j !== i))}>
            Αφαίρεση ερώτησης {i + 1}
          </button>
        </div>
      ))}
      <button
        type="button"
        className="adm-btn justify-self-start"
        onClick={() => form.set("faq", [...faq, { q_el: "", q_en: "", a_el: "", a_en: "" }])}
      >
        <Icon name="plus" size={18} />
        Νέα ερώτηση
      </button>
    </Section>
  );
}

function WineFields({ form, isNew }: FormProps & { isNew: boolean }) {
  return (
    <>
      <Section id="basics" title="Βασικά στοιχεία">
        <Bilingual form={form} k="name" label="Όνομα" />
        <div className="adm-pair">
          <Field label="Είδος" hint="Καθορίζει το φίλτρο της σελίδας «Κρασιά».">
            {(a) => (
              <select {...a} className="adm-input" value={form.value.type} onChange={(e) => form.set("type", e.target.value as Wine["type"])}>
                {Object.entries(TYPES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            )}
          </Field>
          <Text form={form} k="appellation" label="Ονομασία προέλευσης" optional nullable hint="Για παράδειγμα: ΠΟΠ Νάουσα" />
        </div>
        <Bilingual form={form} k="typeLabel" label="Περιγραφή είδους" hint="Για παράδειγμα: Ερυθρός ξηρός" />
        <div className="adm-pair">
          <Tags form={form} k="varieties_el" label="Ποικιλίες" lang="EL" />
          <Tags form={form} k="varieties_en" label="Ποικιλίες" lang="EN" />
        </div>
        <Switch label="Βιολογικό κρασί" checked={form.value.organic} onChange={(on) => form.set("organic", on)} />
      </Section>
      <Section id="photos" title="Φωτογραφίες">
        <ImageField form={form} k="image" label="Φιάλη με διάφανο φόντο" folder={STORAGE_PATHS.wineImages} library="bottles" required />
        <Bilingual form={form} k="imageAlt" label="Περιγραφή φωτογραφίας φιάλης" optional hint="Για όσους δεν βλέπουν την εικόνα και για την Google." />
        <ImageField form={form} k="lifestyleImage" label="Φωτογραφία ατμόσφαιρας" folder={STORAGE_PATHS.wineImages} library="places" />
        <Bilingual form={form} k="lifestyleAlt" label="Περιγραφή φωτογραφίας ατμόσφαιρας" optional nullable />
      </Section>
      <Section id="texts" title="Κείμενα">
        <Bilingual form={form} k="blurb" label="Σύντομη περιγραφή" rows={2} hint="Μία πρόταση, για τις κάρτες της αρχικής και της σελίδας «Κρασιά»." />
        <Bilingual form={form} k="answer" label="Κύριο κείμενο" rows={5} hint="Η πρώτη παράγραφος στη σελίδα του κρασιού." />
        <Bilingual form={form} k="pairing" label="Ταιριάζει με" rows={2} />
        <Choices
          form={form}
          k="pairingTags"
          label="Πιάτα στο «Βρείτε κρασί για το φαγητό σας»"
          hint="Το κρασί προτείνεται όταν ο επισκέπτης διαλέξει ένα από αυτά."
          options={PAIRING_TAGS}
        />
      </Section>
      <TasteProfile form={form} />
      <Section id="technical" title="Τεχνικά στοιχεία" description="Αφήστε κενό ό,τι δεν είναι επιβεβαιωμένο. Δεν θα εμφανιστεί.">
        <div className="adm-pair">
          <NumberField form={form} k="abv" label="Αλκοόλ" unit="% vol" optional />
          <Text form={form} k="servingTemp" label="Θερμοκρασία σερβιρίσματος (°C)" optional nullable hint="Για παράδειγμα: 8–10" />
          <Text form={form} k="vintage" label="Εσοδεία" optional nullable />
          <NumberField form={form} k="bottles" label="Αριθμός φιαλών" optional hint="Για περιορισμένες κυκλοφορίες." />
        </div>
        <Bilingual form={form} k="ageing" label="Ωρίμανση" optional nullable />
        <VineyardChoices form={form} />
      </Section>
      <Faq form={form} />
      <Section
        id="address"
        title="Διεύθυνση σελίδας"
        description={
          isNew
            ? "Αν μείνει κενή, φτιάχνεται από το όνομα."
            : "Αν την αλλάξετε, οι παλιοί σύνδεσμοι προς αυτό το κρασί θα σταματήσουν να λειτουργούν."
        }
      >
        <div className="adm-pair">
          <Text form={form} k="slug_el" label="/el/krasia/" lang="EL" />
          <Text form={form} k="slug_en" label="/en/wines/" lang="EN" />
        </div>
      </Section>
    </>
  );
}

const config: EditorConfig<Wine> = {
  crud: wineCrud,
  basePath: "/admin/wines",
  listTitle: "Κρασιά",
  newTitle: "Νέο κρασί",
  blank: {
    published: false,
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
  },
  name: (w) => w.name_el,
  idSource: (w) => w.name_en || w.name_el,
  validate,
  finish: (w) => ({
    ...w,
    ...slugsOf(w),
    imageAlt_el: w.imageAlt_el.trim() || `Φιάλη ${w.name_el.trim()}`,
    vineyardIds: w.vineyardIds?.length ? w.vineyardIds : null,
    faq: w.faq.filter((f) => f.q_el.trim() && f.a_el.trim()),
  }),
  publicPath: (w) => `/el/krasia/${w.slug_el}`,
  sections: [
    { id: "basics", label: "Βασικά στοιχεία" },
    { id: "photos", label: "Φωτογραφίες" },
    { id: "texts", label: "Κείμενα" },
    { id: "profile", label: "Προφίλ γεύσης" },
    { id: "technical", label: "Τεχνικά στοιχεία" },
    { id: "faq", label: "Συχνές ερωτήσεις" },
    { id: "address", label: "Διεύθυνση σελίδας" },
  ],
  Fields: WineFields,
};

export default function WineEditorPage() {
  return <ItemEditor config={config} />;
}
