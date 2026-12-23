"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import useSWR, { useSWRConfig } from "swr";
import Icon from "@/components/admin/icons";
import PageHeader from "@/components/admin/page-header";
import { Switch, useEditor } from "@/components/admin/fields";
import { announce } from "@/components/admin/announce";
import { useFeedback } from "@/components/admin/feedback";
import { publicUrl } from "@/lib/admin-public-url";
import { slugify } from "@/lib/slug";
import type { Crud } from "@/lib/content-admin";
import type { Managed } from "@/lib/content-docs";

export type Editor<T extends object> = ReturnType<typeof useEditor<T>>;

export interface EditorConfig<T extends Managed> {
  crud: Crud<T>;
  basePath: string;
  /** Name of the list, for the back link */
  listTitle: string;
  newTitle: string;
  /** Blank item for "new" (id and order are filled in on save) */
  blank: Omit<T, "id" | "order">;
  name: (item: T) => string;
  /** Text the id of a new item is made from */
  idSource: (item: T) => string;
  validate: (item: T, others: T[]) => Record<string, string>;
  /** Last touch before saving, e.g. an anchor derived from the name */
  finish?: (item: T) => T;
  /** Public page of a saved item */
  publicPath: (item: T) => string;
  sections: { id: string; label: string }[];
  Fields: React.ComponentType<{ form: Editor<T>; isNew: boolean }>;
}

/** Page component for /admin/<type>/[id], where the id "new" means a blank item. */
export default function ItemEditor<T extends Managed>({ config }: { config: EditorConfig<T> }) {
  const id = decodeURIComponent(useParams<{ id: string }>().id);
  const { crud, basePath, listTitle, newTitle } = config;
  const { data, error, isLoading } = useSWR(["content", crud.name], () => crud.list(), { revalidateOnFocus: false });
  const isNew = id === "new";
  const item = isNew ? ({ ...config.blank, id: "", order: 0 } as unknown as T) : data?.find((x) => x.id === id);

  if (data && item) return <Form key={id} config={config} item={item} all={data} isNew={isNew} />;
  return (
    <>
      <PageHeader title={isNew ? newTitle : listTitle} back={{ href: basePath, label: listTitle }} />
      {isLoading ? (
        <div className="adm-skeleton h-96" aria-label="Φόρτωση" />
      ) : (
        <div className="adm-card p-8">
          <p>{error ? "Τα στοιχεία δεν φορτώθηκαν. Ελέγξτε τη σύνδεσή σας και ανανεώστε τη σελίδα." : "Δεν βρέθηκε. Ίσως έχει διαγραφεί."}</p>
        </div>
      )}
    </>
  );
}

function uniqueId(source: string, taken: Set<string>): string {
  const base = slugify(source) || "item";
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  return id;
}

function Form<T extends Managed>({ config, item, all, isNew }: { config: EditorConfig<T>; item: T; all: T[]; isNew: boolean }) {
  const { crud, basePath, listTitle, newTitle, name, validate, finish, publicPath, sections, Fields } = config;
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const { toast, confirm, setDirty } = useFeedback();
  const form = useEditor<T>(item);
  const [saving, setSaving] = useState(false);
  const { value } = form;
  const published = value.published !== false;
  const errorCount = Object.keys(form.errors).length;

  async function run(action: () => Promise<void>, done: string, next: T[], visible = true) {
    setSaving(true);
    try {
      await action();
      await mutate(["content", crud.name], next, { revalidate: false });
      await announce(toast, done, visible);
      return true;
    } catch (e) {
      console.error(e);
      toast("Δεν αποθηκεύτηκε. Ελέγξτε τη σύνδεσή σας και δοκιμάστε ξανά. Οι αλλαγές σας είναι ακόμα εδώ.", "bad");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    const others = all.filter((x) => x.id !== item.id);
    const errors = validate(value, others);
    for (const [k, v] of Object.entries(value)) {
      if (Number.isNaN(v)) errors[k] = "Γράψτε μόνο αριθμό.";
    }
    if (!form.check(errors)) return;
    let out = value;
    if (isNew) {
      out = {
        ...out,
        id: uniqueId(config.idSource(value), new Set([...all.map((x) => x.id), "new"])),
        order: Math.max(0, ...all.map((x) => x.order)) + 1,
      };
    }
    if (finish) out = finish(out);
    const next = isNew ? [...all, out] : all.map((x) => (x.id === out.id ? out : x));
    if (await run(() => crud.save(out), "Αποθηκεύτηκε.", next, out.published !== false || item.published !== false)) {
      form.reset(out);
      setDirty(false);
      if (isNew) router.replace(`${basePath}/${out.id}`);
    }
  }

  async function onDelete() {
    const ok = await confirm({
      title: `Διαγραφή: ${name(item)}`,
      body: "Θα διαγραφεί οριστικά και δεν επαναφέρεται. Αν θέλετε μόνο να μη φαίνεται, κλείστε την εμφάνιση στον ιστότοπο.",
      action: "Διαγραφή",
      danger: true,
    });
    if (ok && (await run(() => crud.remove(item.id), "Διαγράφηκε.", all.filter((x) => x.id !== item.id)))) {
      setDirty(false);
      router.replace(basePath);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <PageHeader title={isNew ? newTitle : name(item)} back={{ href: basePath, label: listTitle }} />
      <div className="adm-editor">
        <fieldset className="grid gap-5 min-w-0" disabled={saving}>
          <Fields form={form} isNew={isNew} />
        </fieldset>
        <aside className="adm-aside grid gap-5 order-first min-[1100px]:order-none">
          <div className="adm-card p-5">
            <Switch
              label="Εμφάνιση στον ιστότοπο"
              checked={published}
              onChange={(v) => form.set("published", v as T["published"])}
            />
            {!isNew && item.published !== false && (
              <a className="adm-back" href={publicUrl(publicPath(item))} target="_blank" rel="noopener">
                Δείτε το στον ιστότοπο
              </a>
            )}
          </div>
          <nav className="adm-jump" aria-label="Ενότητες της φόρμας">
            {sections.map((s) => <a key={s.id} href={`#${s.id}`}>{s.label}</a>)}
          </nav>
        </aside>
      </div>

      <div className="adm-savebar">
        <button type="submit" className="adm-btn primary" disabled={saving || (!form.dirty && !isNew)}>
          {saving ? "Αποθήκευση…" : "Αποθήκευση"}
        </button>
        <span className="flex-1 min-w-0 text-[14.5px] leading-snug text-[var(--a-soft)]" aria-live="polite">
          {errorCount
            ? errorCount === 1
              ? "Ένα πεδίο χρειάζεται διόρθωση."
              : `${errorCount} πεδία χρειάζονται διόρθωση.`
            : form.dirty
              ? "Έχετε αλλαγές"
              : isNew
                ? ""
                : "Χωρίς αλλαγές"}
        </span>
        {!isNew && (
          <button type="button" className="adm-btn danger max-sm:!px-3" aria-label="Διαγραφή" disabled={saving} onClick={onDelete}>
            <Icon name="trash" size={18} />
            <span className="max-sm:hidden">Διαγραφή</span>
          </button>
        )}
      </div>
    </form>
  );
}
