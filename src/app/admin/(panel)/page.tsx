"use client";

import Link from "next/link";
import useSWR from "swr";
import Icon, { type IconName } from "@/components/admin/icons";
import PageHeader from "@/components/admin/page-header";
import type { ItemView } from "@/components/admin/item-list";
import { experienceView, newsView, teamView, vineyardView, wineView } from "@/components/admin/views";
import { experienceCrud, teamCrud, vineyardCrud, wineCrud, type Crud } from "@/lib/content-admin";
import type { Managed } from "@/lib/content-docs";
import { newsCrud } from "@/lib/news-admin";

interface Area {
  title: string;
  href: string;
  icon: IconName;
  add: string;
  crud: Crud<Managed>;
  view: (item: Managed) => ItemView;
}

/** Pair a content type with its view; the pair is what keeps the types honest. */
const area = <T extends Managed>(a: Omit<Area, "crud" | "view"> & { crud: Crud<T>; view: (item: T) => ItemView }) =>
  a as unknown as Area;

const AREAS: Area[] = [
  area({ title: "Νέα & διακρίσεις", href: "/admin/news", icon: "news", add: "Νέο άρθρο", crud: newsCrud, view: newsView }),
  area({ title: "Κρασιά", href: "/admin/wines", icon: "wine", add: "Νέο κρασί", crud: wineCrud, view: wineView }),
  area({ title: "Αμπελώνες", href: "/admin/vineyards", icon: "vineyard", add: "Νέος αμπελώνας", crud: vineyardCrud, view: vineyardView }),
  area({ title: "Εμπειρίες", href: "/admin/experiences", icon: "visit", add: "Νέα εμπειρία", crud: experienceCrud, view: experienceView }),
  area({ title: "Οι άνθρωποι", href: "/admin/team", icon: "team", add: "Νέο πρόσωπο", crud: teamCrud, view: teamView }),
];

function AreaRow({ area: a }: { area: Area }) {
  const { data, error } = useSWR(["content", a.crud.name], () => a.crud.list(), { revalidateOnFocus: false });
  const hidden = data?.filter((x) => x.published === false).length ?? 0;
  const live = (data?.length ?? 0) - hidden;
  return (
    <li className="adm-row compact">
      <span className="adm-thumb !w-12 !h-12"><Icon name={a.icon} size={24} /></span>
      <div className="min-w-0">
        <Link href={a.href} className="adm-row-title">{a.title}</Link>
        <p className="text-[14px] text-[var(--a-soft)]">
          {error
            ? "Δεν φορτώθηκε. Ελέγξτε τη σύνδεσή σας."
            : data
              ? `${live} στον ιστότοπο${hidden ? `, ${hidden} ${hidden === 1 ? "κρυφό" : "κρυφά"}` : ""}`
              : "Φόρτωση…"}
        </p>
      </div>
      <div className="adm-row-actions">
        <Link href={`${a.href}/new`} className="adm-btn" aria-label={a.add}>
          <Icon name="plus" size={18} />
          <span className="max-md:hidden">{a.add}</span>
        </Link>
      </div>
    </li>
  );
}

/** Published items of one type that lack something the public page would show. */
function MissingRows({ area: a }: { area: Area }) {
  const { data } = useSWR(["content", a.crud.name], () => a.crud.list(), { revalidateOnFocus: false });
  return (data ?? [])
    .filter((x) => x.published !== false)
    .map((x) => ({ id: x.id, ...a.view(x) }))
    .filter((v) => v.missing.length > 0)
    .map((v) => (
      <li key={v.id} className="border-t border-[var(--a-line)] first:border-0">
        <Link href={`${a.href}/${v.id}`} className="block px-5 py-3 hover:bg-[var(--a-tint)]">
          <span className="font-medium">{v.name}</span>
          <span className="block text-[14px] text-[var(--a-soft)]">Λείπει: {v.missing.join(", ")}</span>
        </Link>
      </li>
    ));
}

export default function OverviewPage() {
  return (
    <>
      <PageHeader title="Επισκόπηση" lead="Ό,τι αλλάζετε εδώ εμφανίζεται στον ιστότοπο αμέσως μετά την αποθήκευση." />
      <div className="grid gap-8 items-start xl:grid-cols-[minmax(0,1fr)_360px]">
        <section aria-label="Περιεχόμενο">
          <ul className="adm-card list-none p-0">
            {AREAS.map((a) => <AreaRow key={a.href} area={a} />)}
          </ul>
        </section>
        <section aria-labelledby="missing-heading">
          <div className="adm-card overflow-hidden">
            <div className="px-5 pt-5 pb-3">
              <h2 id="missing-heading" className="adm-h2">Για συμπλήρωση</h2>
              <p className="text-[14px] text-[var(--a-soft)] mt-1">Βρίσκονται στον ιστότοπο, αλλά κάτι τους λείπει.</p>
            </div>
            <ul className="list-none p-0 peer">
              {AREAS.map((a) => <MissingRows key={a.href} area={a} />)}
            </ul>
            <p className="hidden peer-empty:block px-5 pb-5">Τίποτα προς το παρόν.</p>
          </div>
        </section>
      </div>
    </>
  );
}
