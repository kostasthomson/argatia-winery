"use client";

import ItemList from "@/components/admin/item-list";
import { experienceView } from "@/components/admin/views";
import { experienceCrud } from "@/lib/content-admin";

export default function ExperiencesPage() {
  return (
    <ItemList
      crud={experienceCrud}
      basePath="/admin/experiences"
      icon="visit"
      view={experienceView}
      texts={{
        title: "Εμπειρίες",
        lead: "Όσα μπορεί να κλείσει ένας επισκέπτης στη σελίδα «Επίσκεψη». Τιμή και διάρκεια εμφανίζονται μόνο αν τις συμπληρώσετε.",
        add: "Νέα εμπειρία",
        empty: "Δεν υπάρχει καμία εμπειρία. Προσθέστε την πρώτη.",
      }}
    />
  );
}
