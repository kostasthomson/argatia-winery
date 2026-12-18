import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { COLLECTIONS } from "@/lib/constants";
import { sendMail, type SendResult } from "@/lib/mail";
import { SITE, SITE_URL, pick } from "@/lib/site";
import { localizedPath } from "@/lib/seo";

/**
 * Newsletter with double opt-in. Subscribers are stored in Firestore
 * (collection "subscribers") through firebase-admin, so the collection stays
 * closed to every browser client in firestore.rules (deny by default).
 *
 * Env: FIREBASE_ADMIN_CLIENT_EMAIL, FIREBASE_ADMIN_PRIVATE_KEY,
 * FIREBASE_ADMIN_PROJECT_ID (falls back to NEXT_PUBLIC_FIREBASE_PROJECT_ID).
 */

const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

async function adminDb() {
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID ?? process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!clientEmail || !privateKey || !projectId) return null;

  const { getApps, initializeApp, cert } = await import("firebase-admin/app");
  const { getFirestore } = await import("firebase-admin/firestore");
  const app =
    getApps().find((a) => a.name === "newsletter") ??
    initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) }, "newsletter");
  return getFirestore(app);
}

export const subscriberId = (email: string) => sha256(email.trim().toLowerCase()).slice(0, 32);

// ── Emails ─────────────────────────────────────────────────────────

const COPY = {
  el: {
    subject: "Επιβεβαιώστε την εγγραφή σας στο ενημερωτικό της Αργατίας",
    hello: "Γεια σας,",
    body: "Λάβαμε αίτημα εγγραφής αυτής της διεύθυνσης στο ενημερωτικό δελτίο της Αργατίας. Για να ολοκληρωθεί, επιβεβαιώστε με τον παρακάτω σύνδεσμο. Ισχύει για 7 ημέρες.",
    cta: "Επιβεβαίωση εγγραφής",
    ignore: "Αν δεν ζητήσατε εσείς την εγγραφή, αγνοήστε αυτό το μήνυμα και δεν θα σας ξαναγράψουμε.",
  },
  en: {
    subject: "Confirm your subscription to the Argatia newsletter",
    hello: "Hello,",
    body: "We received a request to subscribe this address to the Argatia newsletter. To complete it, confirm with the link below. It is valid for 7 days.",
    cta: "Confirm subscription",
    ignore: "If you did not ask for this, ignore this message and we will not write to you again.",
  },
} as const;

function confirmationMail(locale: "el" | "en", confirmUrl: string, unsubUrl: string) {
  const c = COPY[locale];
  const text = `${c.hello}\n\n${c.body}\n\n${confirmUrl}\n\n${c.ignore}\n\n${pick(SITE.name, locale)}\n${unsubUrl}`;
  const html =
    `<p>${c.hello}</p><p>${c.body}</p>` +
    `<p><a href="${confirmUrl}" style="background:#c69d53;color:#2c2c2c;padding:12px 20px;text-decoration:none;display:inline-block">${c.cta}</a></p>` +
    `<p style="color:#555">${c.ignore}</p><p style="color:#555">${pick(SITE.name, locale)}</p>`;
  return { subject: c.subject, text, html };
}

const apiUrl = (path: string, id: string, token: string, locale: string) =>
  `${SITE_URL}/api/newsletter/${path}?id=${id}&t=${token}&l=${locale}`;

// ── Operations ─────────────────────────────────────────────────────

export type SubscribeResult = SendResult | "already-confirmed";

export async function subscribe(emailRaw: string, locale: "el" | "en"): Promise<SubscribeResult> {
  const email = emailRaw.trim().toLowerCase();
  const db = await adminDb();
  if (!db) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[newsletter] firebase-admin env not set: dry run");
      return "dry-run";
    }
    console.error("[newsletter] firebase-admin is not configured");
    return "unconfigured";
  }

  const id = subscriberId(email);
  const ref = db.collection(COLLECTIONS.subscribers).doc(id);
  const snap = await ref.get();
  if (snap.exists && snap.data()?.status === "confirmed") return "already-confirmed";

  const token = randomBytes(24).toString("hex");
  // Stays the same for life: the owner can put it in the unsubscribe link of every mailing
  const unsubToken: string = snap.data()?.unsubToken ?? randomBytes(24).toString("hex");
  const now = Date.now();
  await ref.set(
    {
      email,
      locale,
      status: "pending",
      tokenHash: sha256(token),
      unsubToken,
      tokenExpiresAt: now + TOKEN_TTL_MS,
      requestedAt: now,
    },
    { merge: true },
  );

  const mail = confirmationMail(locale, apiUrl("confirm", id, token, locale), apiUrl("unsubscribe", id, unsubToken, locale));
  return sendMail({ to: email, ...mail });
}

const same = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

async function load(id: string, token: string) {
  const db = await adminDb();
  if (!db || !/^[a-f0-9]{32}$/.test(id) || !/^[a-f0-9]{48}$/.test(token)) return null;
  const ref = db.collection(COLLECTIONS.subscribers).doc(id);
  const snap = await ref.get();
  const data = snap.data();
  return data ? { ref, data } : null;
}

/** Confirm a pending subscription. Returns the stored locale on success. */
export async function confirm(id: string, token: string): Promise<"el" | "en" | null> {
  const v = await load(id, token);
  if (
    !v ||
    v.data.status !== "pending" ||
    !same(sha256(token), String(v.data.tokenHash ?? "")) ||
    Date.now() > (v.data.tokenExpiresAt ?? 0)
  )
    return null;
  await v.ref.update({ status: "confirmed", confirmedAt: Date.now() });
  return v.data.locale === "en" ? "en" : "el";
}

/** Unsubscribe with the subscriber's permanent private token. */
export async function unsubscribe(id: string, token: string): Promise<boolean> {
  const v = await load(id, token);
  if (!v || !same(token, String(v.data.unsubToken ?? ""))) return false;
  await v.ref.update({ status: "unsubscribed", unsubscribedAt: Date.now() });
  return true;
}

/** Path to the localized result page (/newsletter/confirmed etc.) */
export const statusPath = (locale: "el" | "en", status: "confirmed" | "invalid" | "unsubscribed") =>
  localizedPath(locale, { pathname: "/newsletter/[status]", params: { status } });
