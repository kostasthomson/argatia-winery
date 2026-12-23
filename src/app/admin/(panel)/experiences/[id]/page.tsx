"use client";

import ItemEditor, { type EditorConfig } from "@/components/admin/item-editor";
import { Bilingual, Section, Text } from "@/components/admin/fields";
import { experienceCrud } from "@/lib/content-admin";
import type { Experience } from "@/types/experience";

const config: EditorConfig<Experience> = {
  crud: experienceCrud,
  basePath: "/admin/experiences",
  listTitle: "Εμπειρίες",
  newTitle: "Νέα εμπειρία",
  blank: {
    published: false,
    title_el: "",
    title_en: "",
    text_el: "",
    text_en: "",
    cta_el: "",
    cta_en: "",
    price: null,
    duration_el: null,
    duration_en: null,
  },
  name: (e) => e.title_el,
  idSource: (e) => e.title_en || e.title_el,
  validate: (e) => ({
    ...(!e.title_el.trim() && { title_el: "Γράψτε τον τίτλο στα ελληνικά." }),
    ...(!e.text_el.trim() && { text_el: "Γράψτε την περιγραφή στα ελληνικά." }),
  }),
  publicPath: () => "/el/episkepsi",
  sections: [
    { id: "texts", label: "Κείμενα" },
    { id: "details", label: "Διάρκεια και τιμή" },
  ],
  Fields: ({ form }) => (
    <>
      <Section id="texts" title="Κείμενα">
        <Bilingual form={form} k="title" label="Τίτλος" />
        <Bilingual form={form} k="text" label="Περιγραφή" rows={5} hint="Τι περιλαμβάνει και για ποιους είναι." />
        <Bilingual
          form={form}
          k="cta"
          label="Κείμενο κουμπιού"
          optional
          hint="Το κουμπί ανοίγει τη φόρμα κράτησης. Αν μείνει κενό, μπαίνει ένα γενικό κείμενο."
        />
      </Section>
      <Section id="details" title="Διάρκεια και τιμή" description="Αφήστε κενό ό,τι δεν θέλετε να φαίνεται.">
        <Bilingual form={form} k="duration" label="Διάρκεια" optional nullable hint="Για παράδειγμα: 90 λεπτά" />
        <div className="adm-pair">
          <Text form={form} k="price" label="Τιμή" optional nullable hint="Μαζί με το σύμβολο: 15 €" />
        </div>
      </Section>
    </>
  ),
};

export default function ExperienceEditorPage() {
  return <ItemEditor config={config} />;
}
