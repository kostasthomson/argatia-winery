"use client";

import { useState } from "react";
import ItemEditor, { type Editor, type EditorConfig } from "@/components/admin/item-editor";
import { Bilingual, Field, NumberField, Section, Tags } from "@/components/admin/fields";
import ImageField from "@/components/admin/image-field";
import MapPicker from "@/components/admin/map-picker";
import { STORAGE_PATHS } from "@/lib/constants";
import { vineyardCrud } from "@/lib/content-admin";
import type { Vineyard } from "@/types/vineyard";

/** "40.6012, 21.9876", as copied from Google Maps. NaN marks text that is not a position. */
function parseCoordinates(text: string): [number, number] | null {
  if (!text.trim()) return null;
  const m = text.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
  const lat = Number(m?.[1]);
  const lng = Number(m?.[2]);
  return m && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? [lat, lng] : [NaN, NaN];
}

function Coordinates({ form }: { form: Editor<Vineyard> }) {
  const [text, setText] = useState(form.value.coordinates?.join(", ") ?? "");
  return (
    <Field
      name="coordinates"
      label="Συντεταγμένες"
      optional
      hint="Στο Google Maps πατήστε δεξί κλικ στο σημείο και μετά τους αριθμούς, για αντιγραφή. Τις διαβάζουν οι μηχανές αναζήτησης."
      error={form.errors.coordinates}
    >
      {(a) => (
        <input
          {...a}
          className="adm-input"
          value={text}
          placeholder="40.60, 21.98"
          onChange={(e) => {
            setText(e.target.value);
            form.set("coordinates", parseCoordinates(e.target.value));
          }}
        />
      )}
    </Field>
  );
}

const config: EditorConfig<Vineyard> = {
  crud: vineyardCrud,
  basePath: "/admin/vineyards",
  listTitle: "Αμπελώνες",
  newTitle: "Νέος αμπελώνας",
  blank: {
    published: false,
    name_el: "",
    name_en: "",
    location_el: "",
    location_en: "",
    elevationM: null as unknown as number, // required: checked in validate
    established: null,
    soil_el: "",
    soil_en: "",
    varieties_el: [],
    varieties_en: [],
    rootstock: [],
    description_el: "",
    description_en: "",
    coordinates: null,
    anchor: "",
    mapPoint: null,
    photo: null,
  },
  name: (v) => v.name_el,
  idSource: (v) => v.name_en || v.name_el,
  validate: (v) => ({
    ...(!v.name_el.trim() && { name_el: "Γράψτε το όνομα στα ελληνικά." }),
    ...(!v.location_el.trim() && { location_el: "Γράψτε την περιοχή στα ελληνικά." }),
    ...(!(v.elevationM > 0) && { elevationM: "Γράψτε το υψόμετρο σε μέτρα." }),
    ...(v.coordinates &&
      Number.isNaN(v.coordinates[0]) && { coordinates: "Γράψτε δύο αριθμούς με κόμμα ανάμεσα, π.χ. 40.60, 21.98." }),
  }),
  finish: (v) => ({ ...v, anchor: v.anchor || v.id }),
  publicPath: (v) => `/el/vineyards#${v.anchor}`,
  sections: [
    { id: "basics", label: "Βασικά στοιχεία" },
    { id: "ground", label: "Έδαφος και φυτά" },
    { id: "photo", label: "Φωτογραφία" },
    { id: "map", label: "Θέση στον χάρτη" },
  ],
  Fields: ({ form }) => (
    <>
      <Section id="basics" title="Βασικά στοιχεία">
        <Bilingual form={form} k="name" label="Όνομα" />
        <Bilingual form={form} k="location" label="Περιοχή" />
        <div className="adm-pair">
          <NumberField form={form} k="elevationM" label="Υψόμετρο" unit="μέτρα" />
          <NumberField form={form} k="established" label="Έτος φύτευσης" optional />
        </div>
        <Bilingual form={form} k="description" label="Περιγραφή" rows={6} />
      </Section>
      <Section id="ground" title="Έδαφος και φυτά">
        <Bilingual form={form} k="soil" label="Έδαφος" rows={2} />
        <div className="adm-pair">
          <Tags form={form} k="varieties_el" label="Ποικιλίες" lang="EL" />
          <Tags form={form} k="varieties_en" label="Ποικιλίες" lang="EN" />
        </div>
        <Tags form={form} k="rootstock" label="Υποκείμενα" optional />
      </Section>
      <Section id="photo" title="Φωτογραφία" description="Οριζόντια φωτογραφία από τον ίδιο τον αμπελώνα.">
        <ImageField form={form} k="photo" label="Φωτογραφία αμπελώνα" folder={STORAGE_PATHS.siteImages} library="places" />
      </Section>
      <Section id="map" title="Θέση στον χάρτη" description="Ο σχεδιασμένος χάρτης της σελίδας «Αμπελώνες».">
        <MapPicker form={form} />
        <Coordinates form={form} />
      </Section>
    </>
  ),
};

export default function VineyardEditorPage() {
  return <ItemEditor config={config} />;
}
