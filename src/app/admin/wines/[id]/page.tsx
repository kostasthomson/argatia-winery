"use client";

import { useParams } from "next/navigation";
import useSWR from "swr";
import AuthGuard from "@/components/auth/auth-guard";
import AdminHeader from "@/components/admin/admin-header";
import WineForm from "@/components/admin/wine-form";
import { getWineAdmin } from "@/lib/wines-admin";

export default function AdminWineEditPage() {
  return (
    <AuthGuard>
      <EditWine />
    </AuthGuard>
  );
}

function EditWine() {
  const { id } = useParams<{ id: string }>();
  const { data: wine, isLoading } = useSWR(["admin-wine", id], () => getWineAdmin(id), {
    revalidateOnFocus: false,
  });

  return (
    <div className="min-h-screen bg-[#f8f6f3]">
      <AdminHeader title="Επεξεργασία Κρασιού" />
      <main className="max-w-4xl mx-auto px-6 py-10">
        {isLoading ? (
          <div className="h-48 bg-gray-200 rounded animate-pulse" />
        ) : wine ? (
          <WineForm wine={wine} />
        ) : (
          <p className="text-center text-lg text-gray-500">Το κρασί δεν βρέθηκε.</p>
        )}
      </main>
    </div>
  );
}
