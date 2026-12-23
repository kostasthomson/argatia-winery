"use client";

import ItemList from "@/components/admin/item-list";
import { teamView } from "@/components/admin/views";
import { teamCrud } from "@/lib/content-admin";

export default function TeamPage() {
  return (
    <ItemList
      crud={teamCrud}
      basePath="/admin/team"
      icon="team"
      view={teamView}
      texts={{
        title: "Οι άνθρωποι",
        lead: "Η οικογένεια και οι συνεργάτες στη σελίδα «Το οινοποιείο».",
        add: "Νέο πρόσωπο",
        empty: "Δεν έχει προστεθεί κανείς. Προσθέστε το πρώτο πρόσωπο.",
      }}
    />
  );
}
