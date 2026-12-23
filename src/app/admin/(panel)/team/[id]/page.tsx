"use client";

import ItemEditor, { type EditorConfig } from "@/components/admin/item-editor";
import { Bilingual, Section } from "@/components/admin/fields";
import ImageField from "@/components/admin/image-field";
import { STORAGE_PATHS } from "@/lib/constants";
import { teamCrud } from "@/lib/content-admin";
import type { TeamMember } from "@/types/team";

const config: EditorConfig<TeamMember> = {
  crud: teamCrud,
  basePath: "/admin/team",
  listTitle: "Οι άνθρωποι",
  newTitle: "Νέο πρόσωπο",
  blank: {
    published: false,
    name_el: "",
    name_en: "",
    role_el: "",
    role_en: "",
    bio_el: "",
    bio_en: "",
    photo: null,
    photoAlt_el: "",
    photoAlt_en: "",
  },
  name: (p) => p.name_el,
  idSource: (p) => p.name_en || p.name_el,
  validate: (p) => ({
    ...(!p.name_el.trim() && { name_el: "Γράψτε το όνομα στα ελληνικά." }),
    ...(!p.role_el.trim() && { role_el: "Γράψτε την ιδιότητα στα ελληνικά." }),
  }),
  publicPath: () => "/el/about",
  sections: [
    { id: "person", label: "Στοιχεία" },
    { id: "photo", label: "Φωτογραφία" },
  ],
  Fields: ({ form }) => (
    <>
      <Section id="person" title="Στοιχεία">
        <Bilingual form={form} k="name" label="Ονοματεπώνυμο" />
        <Bilingual form={form} k="role" label="Ιδιότητα" hint="Για παράδειγμα: Οινολόγος" />
        <Bilingual form={form} k="bio" label="Λίγα λόγια" rows={5} optional hint="Δύο ή τρεις προτάσεις αρκούν." />
      </Section>
      <Section id="photo" title="Φωτογραφία" description="Κάθετη φωτογραφία, με το πρόσωπο στο κέντρο.">
        <ImageField form={form} k="photo" label="Πορτρέτο" folder={STORAGE_PATHS.siteImages} library="people" />
        <Bilingual
          form={form}
          k="photoAlt"
          label="Περιγραφή φωτογραφίας"
          optional
          hint="Για όσους δεν βλέπουν την εικόνα και για την Google. Αν μείνει κενή, μπαίνει το όνομα."
        />
      </Section>
    </>
  ),
};

export default function TeamEditorPage() {
  return <ItemEditor config={config} />;
}
