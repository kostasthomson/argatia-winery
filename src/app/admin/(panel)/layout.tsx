import AuthGuard from "@/components/auth/auth-guard";
import FeedbackProvider from "@/components/admin/feedback";
import AdminShell from "@/components/admin/shell";

/** Every signed-in admin page: auth guard, navigation, toasts and dialogs. */
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <FeedbackProvider>
        <AdminShell>{children}</AdminShell>
      </FeedbackProvider>
    </AuthGuard>
  );
}
