import type { Metadata, Viewport } from "next";
import AuthProvider from "@/components/auth/auth-provider";
import { fontClassName } from "@/lib/fonts";
import "../globals.css";
import "./admin.css";

// Admin pages are always server-rendered on demand (never statically generated)
// because they require live Firebase Auth state and real credentials.
export const dynamic = "force-dynamic";

export const viewport: Viewport = { themeColor: "#f8f6f3" };

export const metadata: Metadata = {
  title: {
    template: "%s | Admin — Argatia",
    default: "Admin — Argatia Winery",
  },
  // Prevent search engines from indexing admin pages
  robots: { index: false, follow: false },
};

/**
 * Admin root layout (its own <html>, separate from the public locale tree).
 * No Header/Footer, no i18n provider.
 * AuthProvider makes useAuth() available to all admin child components.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="el" className={fontClassName}>
      <body className="adm">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
