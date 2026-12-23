"use client";

import { useState } from "react";
import ItemEditor, { type Editor, type EditorConfig } from "@/components/admin/item-editor";
import { Bilingual, Field, Section, Switch, Text } from "@/components/admin/fields";
import ImageField from "@/components/admin/image-field";
import RichTextEditor from "@/components/admin/rich-text-editor";
import { CATEGORY_LABELS } from "@/components/admin/views";
import { DEFAULT_NEWS_CATEGORY, NEWS_CATEGORIES, STORAGE_PATHS, type NewsCategory } from "@/lib/constants";
import { newsCrud, type NewsEntry } from "@/lib/news-admin";
import { slugify } from "@/lib/slug";
import { validateNewsInput } from "@/lib/validation";

const slugOf = (n: NewsEntry) => n.slug?.trim() || slugify(n.title_en?.trim() || n.title_el);

/** YYYY-MM-DD in the owner's own time zone, for <input type="date">. */
function dateValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function Body({ form }: { form: Editor<NewsEntry> }) {
  const [lang, setLang] = useState<"el" | "en">("el");
  const key = `content_${lang}` as const;
  const error = form.errors.content_el;
  return (
    <div data-field="content_el">
      <div className="flex flex-wrap items-center gap-2 mb-3" role="group" aria-label="Γλώσσα κειμένου">
        <button type="button" className="adm-choice" aria-pressed={lang === "el"} onClick={() => setLang("el")}>Ελληνικά</button>
        <button type="button" className="adm-choice" aria-pressed={lang === "en"} onClick={() => setLang("en")}>English</button>
      </div>
      <RichTextEditor
        key={lang}
        content={form.value[key] ?? ""}
        onChange={(html) => form.set(key, html)}
        placeholder={lang === "el" ? "Γράψτε το κείμενο του άρθρου…" : "Αν μείνει κενό, εμφανίζεται το ελληνικό κείμενο."}
        id={key}
        ariaLabel={lang === "el" ? "Κείμενο άρθρου, ελληνικά" : "Κείμενο άρθρου, αγγλικά"}
        ariaInvalid={Boolean(error) && lang === "el"}
      />
      {error && <p className="adm-error" role="alert">{error}</p>}
    </div>
  );
}

function NewsFields({ form, isNew }: { form: Editor<NewsEntry>; isNew: boolean }) {
  const { value } = form;
  return (
    <>
      <Section id="title" title="Τίτλος και περίληψη">
        <Bilingual form={form} k="title" label="Τίτλος" maxLength={200} />
        <Bilingual form={form} k="excerpt" label="Περίληψη" rows={3} optional maxLength={500} hint="Μία ή δύο προτάσεις, για τη λίστα των νέων και την αρχική." />
      </Section>
      <Section id="body" title="Κείμενο">
        <Body form={form} />
      </Section>
      <Section id="photo" title="Φωτογραφία">
        <ImageField form={form} k="imageUrl" label="Κύρια φωτογραφία" folder={STORAGE_PATHS.newsImages} library="places" />
        <Bilingual form={form} k="imageAlt" label="Περιγραφή φωτογραφίας" optional maxLength={200} hint="Για όσους δεν βλέπουν την εικόνα και για την Google." />
      </Section>
      <Section id="details" title="Στοιχεία δημοσίευσης">
        <Switch label="Προβολή στην αρχική σελίδα" checked={value.featured} onChange={(on) => form.set("featured", on)} />
        <div className="adm-pair">
          <Field name="category" label="Κατηγορία" hint="Οι διακρίσεις εμφανίζονται και στη σελίδα «Διακρίσεις»." error={form.errors.category}>
            {(a) => (
              <select {...a} className="adm-input" value={value.category} onChange={(e) => form.set("category", e.target.value as NewsCategory)}>
                {NEWS_CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
              </select>
            )}
          </Field>
          <Field name="date" label="Ημερομηνία" error={form.errors.date}>
            {(a) => (
              <input
                {...a}
                type="date"
                className="adm-input"
                value={dateValue(value.date)}
                onChange={(e) => form.set("date", e.target.value ? new Date(`${e.target.value}T12:00:00`).toISOString() : "")}
              />
            )}
          </Field>
          <Text form={form} k="author" label="Συγγραφέας" maxLength={100} />
          <Text
            form={form}
            k="slug"
            label="Διεύθυνση άρθρου"
            optional
            maxLength={80}
            hint={
              isNew
                ? "Αν μείνει κενή, φτιάχνεται από τον τίτλο."
                : "Αν την αλλάξετε, οι παλιοί σύνδεσμοι προς το άρθρο θα σταματήσουν να λειτουργούν."
            }
          />
        </div>
      </Section>
    </>
  );
}

const config: EditorConfig<NewsEntry> = {
  crud: newsCrud,
  basePath: "/admin/news",
  listTitle: "Νέα & διακρίσεις",
  newTitle: "Νέο άρθρο",
  blank: {
    title_el: "",
    title_en: "",
    content_el: "",
    content_en: "",
    excerpt_el: "",
    excerpt_en: "",
    imageAlt_el: "",
    imageAlt_en: "",
    author: "",
    category: DEFAULT_NEWS_CATEGORY,
    slug: "",
    featured: false,
    published: false,
    date: new Date().toISOString(),
    updatedAt: "",
  },
  name: (n) => n.title_el,
  idSource: slugOf,
  validate(n, others) {
    const checked = validateNewsInput({ ...n, slug: slugOf(n) });
    const errors = checked.valid ? {} : { ...checked.errors };
    if (!n.title_el.trim()) delete errors.slug; // made from the title
    if (!n.date) errors.date = "Διαλέξτε ημερομηνία.";
    if (others.some((o) => o.slug === slugOf(n))) errors.slug = "Τη διεύθυνση αυτή την έχει ήδη άλλο άρθρο.";
    return errors;
  },
  finish: (n) => ({ ...n, slug: slugOf(n) }),
  publicPath: (n) => `/el/news/${n.slug || n.id}`,
  sections: [
    { id: "title", label: "Τίτλος και περίληψη" },
    { id: "body", label: "Κείμενο" },
    { id: "photo", label: "Φωτογραφία" },
    { id: "details", label: "Στοιχεία δημοσίευσης" },
  ],
  Fields: NewsFields,
};

export default function NewsEditorPage() {
  return <ItemEditor config={config} />;
}
