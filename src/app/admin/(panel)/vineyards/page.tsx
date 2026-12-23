"use client";

import ItemList from "@/components/admin/item-list";
import { vineyardView } from "@/components/admin/views";
import { vineyardCrud } from "@/lib/content-admin";

export default function VineyardsPage() {
  return (
    <ItemList
      crud={vineyardCrud}
      basePath="/admin/vineyards"
      icon="vineyard"
      view={vineyardView}
      texts={{
        title: "Αμπελώνες",
        lead: "Τα αμπελοτόπια στον χάρτη, στη σελίδα «Αμπελώνες» και στα υψόμετρα της αρχικής.",
        add: "Νέος αμπελώνας",
        empty: "Δεν υπάρχει κανένας αμπελώνας. Προσθέστε τον πρώτο.",
        deleteNote: "Θα πάψει να εμφανίζεται και στα κρασιά που τον αναφέρουν.",
      }}
    />
  );
}
