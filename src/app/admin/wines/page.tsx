"use client";

import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import AuthGuard from "@/components/auth/auth-guard";
import AdminHeader from "@/components/admin/admin-header";
import { deleteWine, getAllWinesAdmin, importBundledWines, setWinePublished } from "@/lib/wines-admin";
import type { Wine } from "@/types/wine";

export default function AdminWinesPage() {
  return (
    <AuthGuard>
      <WinesList />
    </AuthGuard>
  );
}

function WinesList() {
  const { data, isLoading, mutate } = useSWR("admin-wines", getAllWinesAdmin, { revalidateOnFocus: false });
  const wines = data ?? [];
  const [msg, setMsg] = useState("");

  async function togglePublished(w: Wine) {
    await setWinePublished(w.id, !(w.published ?? true));
    mutate();
  }

  async function remove(w: Wine) {
    if (!window.confirm(`Διαγραφή του «${w.name_el}»; Η ενέργεια δεν αναιρείται.`)) return;
    await deleteWine(w.id);
    mutate();
  }

  async function importWines() {
    if (!window.confirm("Θα προστεθούν στη βάση τα 5 κρασιά που υπάρχουν σήμερα στον ιστότοπο. Όσα υπάρχουν ήδη δεν αλλάζουν. Συνέχεια;")) return;
    try {
      const n = await importBundledWines();
      setMsg(n ? `Προστέθηκαν ${n} κρασιά.` : "Δεν χρειάστηκε εισαγωγή: όλα υπάρχουν ήδη.");
      mutate();
    } catch {
      setMsg("Η εισαγωγή απέτυχε. Βεβαιωθείτε ότι οι κανόνες Firestore έχουν δημοσιευτεί.");
    }
  }

  return (
    <div className="min-h-screen bg-[#f8f6f3]">
      <AdminHeader title="Διαχείριση Κρασιών" />
      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8 gap-4 flex-wrap">
          <div>
            <h2 className="text-2xl font-light" style={{ fontFamily: "var(--font-serif)" }}>Κρασιά</h2>
            <p className="text-sm text-gray-400 mt-1">{wines.length} συνολικά</p>
          </div>
          <Link href="/admin/wines/new" className="btn btn-gold text-sm">+ Νέο Κρασί</Link>
        </div>

        {msg && <p role="status" className="mb-6 text-sm bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">{msg}</p>}

        {isLoading ? (
          <div className="h-32 bg-gray-200 rounded animate-pulse" />
        ) : wines.length === 0 ? (
          <div className="text-center bg-white border border-dashed border-gray-300 rounded-xl p-10">
            <p className="mb-2">Δεν υπάρχουν κρασιά στη βάση ακόμα.</p>
            <p className="text-sm text-gray-500 mb-6">
              Ο ιστότοπος δείχνει προς το παρόν τα κρασιά που είναι ενσωματωμένα στον κώδικα.
              Εισάγετέ τα μία φορά για να μπορείτε να τα επεξεργάζεστε από εδώ.
            </p>
            <button type="button" className="btn btn-gold text-sm" onClick={importWines}>
              Εισαγωγή των τρεχόντων κρασιών
            </button>
          </div>
        ) : (
          <ul className="space-y-3">
            {wines.map((w) => {
              const published = w.published ?? true;
              return (
                <li key={w.id} className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-4 flex-wrap">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {w.image && <img src={w.image} alt="" className="h-16 w-10 object-contain bg-[#f3eee6] rounded" />}
                  <div className="flex-1 min-w-[200px]">
                    <p className="font-medium">{w.name_el}</p>
                    <p className="text-xs text-gray-400">
                      {w.typeLabel_el} · σειρά {w.order} · {w.profile ? "με προφίλ γεύσης" : "χωρίς προφίλ γεύσης"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => togglePublished(w)}
                    className={`text-xs px-3 py-1 rounded-full border ${published ? "border-green-300 text-green-700 bg-green-50" : "border-gray-300 text-gray-500"}`}
                    aria-pressed={published}
                  >
                    {published ? "Δημοσιευμένο" : "Πρόχειρο"}
                  </button>
                  <Link href={`/admin/wines/${w.id}`} className="text-sm text-[#8a6a2f] underline">Επεξεργασία</Link>
                  <button type="button" onClick={() => remove(w)} className="text-sm text-red-600 underline">Διαγραφή</button>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
