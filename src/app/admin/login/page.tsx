"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/admin/icons";
import { publicUrl } from "@/lib/admin-public-url";
import { useAuth } from "@/hooks/useAuth";
import { signIn } from "@/lib/auth";
import type { FirebaseError } from "firebase/app";

const MAX_FAILURES = 5;
const LOCKOUT_MS = 15 * 60 * 1000;
const LOCK_KEY = "argatia-admin-login";

function readLock(): { failures: number; lockedUntil: number } {
  try {
    const raw = localStorage.getItem(LOCK_KEY);
    return raw ? JSON.parse(raw) : { failures: 0, lockedUntil: 0 };
  } catch {
    return { failures: 0, lockedUntil: 0 };
  }
}

/**
 * Admin login page.
 * - Redirects to /admin if already authenticated.
 * - On submit, calls Firebase signInWithEmailAndPassword.
 * - Maps Firebase error codes to user-friendly messages.
 * - Rate-limited at the Firebase level (its own failed-attempt throttling) and
 *   by a client-side lockout here (5 failures → 15 minutes, stored in
 *   localStorage). The client lockout only slows casual guessing; the real
 *   guards are Firebase Auth and the owner-UID Firestore/Storage rules.
 * - Page loads are rate-limited and sent with X-Robots-Tag: noindex in
 *   src/middleware.ts.
 */
export default function LoginPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [siteHref, setSiteHref] = useState("/el");
  useEffect(() => setSiteHref(publicUrl("/el")), []);

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user) {
      router.replace("/admin");
    }
  }, [user, loading, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Συμπληρώστε το email και τον κωδικό.");
      return;
    }

    const lock = readLock();
    if (Date.now() < lock.lockedUntil) {
      const minutes = Math.ceil((lock.lockedUntil - Date.now()) / 60000);
      setError(`Πάρα πολλές αποτυχημένες προσπάθειες. Δοκιμάστε ξανά σε ${minutes} λεπτά.`);
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      await signIn(email.trim(), password);
      localStorage.removeItem(LOCK_KEY);
      router.replace("/admin");
    } catch (err) {
      const failures = lock.failures + 1;
      try {
        localStorage.setItem(
          LOCK_KEY,
          JSON.stringify({
            failures: failures >= MAX_FAILURES ? 0 : failures,
            lockedUntil: failures >= MAX_FAILURES ? Date.now() + LOCKOUT_MS : 0,
          }),
        );
      } catch {
        // storage unavailable: Firebase's own throttling still applies
      }
      const code = (err as FirebaseError).code;
      setError(mapFirebaseError(code));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f6f3]">
        <div className="w-8 h-8 border-2 border-[#c69d53] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <main className="min-h-screen grid lg:grid-cols-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/vineyard-aerial.jpg" alt="" className="hidden lg:block w-full h-screen object-cover" />
      <div className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-[380px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/brand/logo-gold.png" alt="Αργατία" width={170} className="mb-10 -ml-[17px]" />
          <h1 className="adm-title">Διαχείριση ιστοτόπου</h1>
          <p className="adm-lead mb-8">Συνδεθείτε για να αλλάξετε κείμενα, κρασιά και φωτογραφίες.</p>

          <form onSubmit={handleSubmit} noValidate aria-label="Σύνδεση" className="grid gap-5">
            {error && <p role="alert" className="adm-error !mt-0">{error}</p>}
            <div>
              <label htmlFor="email" className="adm-label">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="adm-input"
                autoComplete="username"
                required
                disabled={submitting}
              />
            </div>
            <div>
              <label htmlFor="password" className="adm-label">Κωδικός</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="adm-input"
                autoComplete="current-password"
                required
                disabled={submitting}
              />
            </div>
            <button type="submit" disabled={submitting} className="adm-btn primary w-full">
              {submitting ? "Σύνδεση…" : "Σύνδεση"}
            </button>
          </form>

          <a href={siteHref} className="adm-back mt-6">
            <Icon name="back" size={18} />
            Επιστροφή στον ιστότοπο
          </a>
        </div>
      </div>
    </main>
  );
}

/** Maps Firebase Auth error codes to readable Greek messages. */
function mapFirebaseError(code: string): string {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Λανθασμένο email ή κωδικός. Δοκιμάστε ξανά.";
    case "auth/too-many-requests":
      return "Πάρα πολλές αποτυχημένες προσπάθειες. Δοκιμάστε αργότερα.";
    case "auth/network-request-failed":
      return "Πρόβλημα σύνδεσης. Ελέγξτε το internet.";
    default:
      return "Παρουσιάστηκε σφάλμα. Δοκιμάστε ξανά.";
  }
}
