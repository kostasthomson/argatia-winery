"use client";

import AuthGuard from "@/components/auth/auth-guard";
import AdminHeader from "@/components/admin/admin-header";
import WineForm from "@/components/admin/wine-form";

export default function AdminWineNewPage() {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#f8f6f3]">
        <AdminHeader title="Νέο Κρασί" />
        <main className="max-w-4xl mx-auto px-6 py-10">
          <WineForm />
        </main>
      </div>
    </AuthGuard>
  );
}
