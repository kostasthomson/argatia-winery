"use client";

import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import Icon, { type IconName } from "@/components/admin/icons";
import PageHeader from "@/components/admin/page-header";
import { Switch } from "@/components/admin/fields";
import { useFeedback } from "@/components/admin/feedback";
import { announce } from "@/components/admin/announce";
import type { Crud } from "@/lib/content-admin";
import type { Managed } from "@/lib/content-docs";

/** How one item looks in a list and on the overview page. */
export interface ItemView {
  name: string;
  meta: string;
  image?: string | null;
  /** Fit the whole picture (bottles) instead of cropping it */
  contain?: boolean;
  /** Content the public page would benefit from */
  missing: string[];
}

export interface ListTexts {
  title: string;
  lead: string;
  add: string;
  empty: string;
  /** Extra sentence in the delete dialog */
  deleteNote?: string;
}

/** List of one content type: order, visibility, edit, delete. */
export default function ItemList<T extends Managed>({
  crud,
  basePath,
  texts,
  icon,
  view,
  ordered = true,
  toolbar,
  filter,
  extraAction,
}: {
  crud: Crud<T>;
  basePath: string;
  texts: ListTexts;
  icon: IconName;
  view: (item: T) => ItemView;
  /** The owner sets the display order (off for articles, which go by date) */
  ordered?: boolean;
  toolbar?: React.ReactNode;
  filter?: (item: T) => boolean;
  extraAction?: (item: T, name: string, apply: (next: T, action: () => Promise<void>, done: string) => void) => React.ReactNode;
}) {
  const { data, error, isLoading, mutate } = useSWR(["content", crud.name], () => crud.list(), { revalidateOnFocus: false });
  const { toast, confirm } = useFeedback();
  const [busy, setBusy] = useState(false);
  const items = data ?? [];
  const shown = filter ? items.filter(filter) : items;

  /** Show the result at once, save, and go back to the stored state on failure. */
  async function apply(next: T[], action: () => Promise<void>, done: string) {
    setBusy(true);
    try {
      await mutate(
        async () => {
          await action();
          return next;
        },
        { optimisticData: next, rollbackOnError: true, revalidate: false },
      );
      await announce(toast, done);
    } catch (e) {
      console.error(e);
      toast("Η αλλαγή δεν αποθηκεύτηκε. Ελέγξτε τη σύνδεσή σας και δοκιμάστε ξανά.", "bad");
    } finally {
      setBusy(false);
    }
  }

  function move(index: number, by: -1 | 1) {
    const next = items.slice();
    [next[index], next[index + by]] = [next[index + by], next[index]];
    const ordered = next.map((x, i) => ({ ...x, order: i + 1 }));
    apply(ordered, () => crud.reorder(ordered.map((x) => x.id)), "Η σειρά άλλαξε.");
  }

  return (
    <>
      <PageHeader
        title={texts.title}
        lead={texts.lead}
        actions={
          <Link href={`${basePath}/new`} className="adm-btn primary">
            <Icon name="plus" size={18} />
            {texts.add}
          </Link>
        }
      />

      {toolbar && items.length > 0 && toolbar}

      {isLoading ? (
        <div className="adm-skeleton h-64" aria-label="Φόρτωση" />
      ) : error ? (
        <div className="adm-card p-8">
          <p>Η λίστα δεν φορτώθηκε. Ελέγξτε τη σύνδεσή σας.</p>
          <button type="button" className="adm-btn mt-4" onClick={() => mutate()}>Δοκιμή ξανά</button>
        </div>
      ) : items.length === 0 ? (
        <div className="adm-card p-8">
          <p>{texts.empty}</p>
        </div>
      ) : shown.length === 0 ? (
        <div className="adm-card p-8">
          <p>Κανένα αποτέλεσμα. Αλλάξτε την αναζήτηση ή το φίλτρο.</p>
        </div>
      ) : (
        <ul className="adm-card list-none p-0">
          {shown.map((item, i) => {
            const v = view(item);
            const published = item.published !== false;
            const href = `${basePath}/${item.id}`;
            return (
              <li key={item.id} className="adm-row">
                <span className={`adm-thumb ${v.contain ? "contain" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {v.image ? <img src={v.image} alt="" loading="lazy" /> : <Icon name={icon} size={26} />}
                </span>
                <div className="min-w-0">
                  <Link href={href} className="adm-row-title">{v.name}</Link>
                  <p className="text-[14px] text-[var(--a-soft)]">{v.meta}</p>
                  {v.missing.length > 0 && (
                    <p className="mt-1"><span className="adm-pill warn">Λείπει: {v.missing.join(", ")}</span></p>
                  )}
                </div>
                <span className="adm-row-go"><Icon name="back" /></span>
                <div className="adm-row-actions">
                  <span className="flex items-center gap-2 text-[14px] text-[var(--a-soft)]">
                    <Switch
                      hideLabel
                      label={`${v.name}: εμφάνιση στον ιστότοπο`}
                      checked={published}
                      onChange={(on) =>
                        !busy &&
                        apply(
                          items.map((x) => (x.id === item.id ? { ...x, published: on } : x)),
                          () => crud.setPublished(item.id, on),
                          on ? "Δημοσιεύτηκε." : "Αποσύρθηκε.",
                        )
                      }
                    />
                    <span className="w-[3.2rem]" aria-hidden="true">{published ? "Ορατό" : "Κρυφό"}</span>
                  </span>
                  <span className="flex">
                    {extraAction?.(item, v.name, (next, action, done) => {
                      if (!busy) apply(items.map((x) => (x.id === next.id ? next : x)), action, done);
                    })}
                    {ordered && (
                      <>
                        <button type="button" className="adm-icon-btn" disabled={busy || i === 0} aria-label={`${v.name}: πιο πάνω`} onClick={() => move(i, -1)}>
                          <Icon name="up" />
                        </button>
                        <button type="button" className="adm-icon-btn" disabled={busy || i === items.length - 1} aria-label={`${v.name}: πιο κάτω`} onClick={() => move(i, 1)}>
                          <Icon name="down" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      className="adm-icon-btn hover:!text-[var(--a-bad)]"
                      disabled={busy}
                      aria-label={`Διαγραφή: ${v.name}`}
                      onClick={async () => {
                        const ok = await confirm({
                          title: `Διαγραφή: ${v.name}`,
                          body: `Θα διαγραφεί οριστικά και δεν επαναφέρεται. ${texts.deleteNote ?? "Αν θέλετε μόνο να μη φαίνεται, κρύψτε το από τον διακόπτη."}`,
                          action: "Διαγραφή",
                          danger: true,
                        });
                        if (ok) apply(items.filter((x) => x.id !== item.id), () => crud.remove(item.id), "Διαγράφηκε.");
                      }}
                    >
                      <Icon name="trash" />
                    </button>
                  </span>
                  <Link href={href} className="adm-btn adm-row-edit">Επεξεργασία</Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
