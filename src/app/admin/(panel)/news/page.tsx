"use client";

import { useState } from "react";
import Icon from "@/components/admin/icons";
import ItemList from "@/components/admin/item-list";
import { newsView } from "@/components/admin/views";
import { newsCrud, setFeatured, type NewsEntry } from "@/lib/news-admin";

const FILTERS: { id: string; label: string; test: (n: NewsEntry) => boolean }[] = [
  { id: "all", label: "Όλα", test: () => true },
  { id: "live", label: "Ορατά", test: (n) => n.published },
  { id: "draft", label: "Κρυφά", test: (n) => !n.published },
  { id: "award", label: "Διακρίσεις", test: (n) => n.category === "award" },
  { id: "featured", label: "Στην αρχική", test: (n) => n.featured },
];

/** Ignore case and accents, so "κρασι" finds "Κρασί". */
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function NewsPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const test = FILTERS.find((f) => f.id === filter)!.test;

  return (
    <ItemList
      crud={newsCrud}
      basePath="/admin/news"
      icon="news"
      view={newsView}
      ordered={false}
      filter={(n) => test(n) && plain(`${n.title_el} ${n.title_en ?? ""}`).includes(plain(search.trim()))}
      toolbar={
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <input
            type="search"
            className="adm-input sm:max-w-[260px]"
            aria-label="Αναζήτηση στους τίτλους"
            placeholder="Αναζήτηση τίτλου"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {FILTERS.map((f) => (
            <button key={f.id} type="button" className="adm-choice" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
      }
      extraAction={(n, name, apply) => (
        <button
          type="button"
          className={`adm-icon-btn ${n.featured ? "!text-[var(--a-gold-ink)]" : ""}`}
          aria-pressed={n.featured}
          aria-label={`${name}: προβολή στην αρχική`}
          title={n.featured ? "Προβάλλεται στην αρχική" : "Προβολή στην αρχική"}
          onClick={() =>
            apply(
              { ...n, featured: !n.featured },
              () => setFeatured(n.id, !n.featured),
              n.featured ? "Αφαιρέθηκε από την αρχική." : "Προστέθηκε στην αρχική.",
            )
          }
        >
          <Icon name="star" fill={n.featured} />
        </button>
      )}
      texts={{
        title: "Νέα & διακρίσεις",
        lead: "Τα άρθρα του ιστοτόπου, από το πιο πρόσφατο. Το αστέρι τα βάζει στην αρχική σελίδα.",
        add: "Νέο άρθρο",
        empty: "Δεν υπάρχει κανένα άρθρο. Γράψτε το πρώτο.",
      }}
    />
  );
}
