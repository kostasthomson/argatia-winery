"use client";

import ItemList from "@/components/admin/item-list";
import { wineView } from "@/components/admin/views";
import { wineCrud } from "@/lib/content-admin";

export default function WinesPage() {
  return (
    <ItemList
      crud={wineCrud}
      basePath="/admin/wines"
      icon="wine"
      view={wineView}
      texts={{
        title: "Κρασιά",
        lead: "Οι ετικέτες της σελίδας «Κρασιά», της αρχικής και των φύλλων προϊόντος. Η σειρά εδώ είναι η σειρά στον ιστότοπο.",
        add: "Νέο κρασί",
        empty: "Δεν υπάρχει κανένα κρασί. Προσθέστε το πρώτο.",
      }}
    />
  );
}
