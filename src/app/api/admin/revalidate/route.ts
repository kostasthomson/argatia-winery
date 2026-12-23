import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { OWNER_UID } from "@/lib/constants";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Rebuild the public pages after the owner saves in the admin panel.
 * Only the owner's Firebase ID token is accepted. Verifying it needs just the
 * project id (Google's public keys), not a service account.
 */
export async function POST(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return NextResponse.json({ success: false }, { status: 401 });

  try {
    const { getApps, initializeApp } = await import("firebase-admin/app");
    const { getAuth } = await import("firebase-admin/auth");
    const name = "id-token";
    const app =
      getApps().find((a) => a.name === name) ??
      initializeApp({ projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID }, name);
    const { uid } = await getAuth(app).verifyIdToken(token);
    if (uid !== OWNER_UID) return NextResponse.json({ success: false }, { status: 403 });
  } catch (error) {
    console.error("revalidate: token rejected:", error);
    return NextResponse.json({ success: false }, { status: 401 });
  }

  revalidatePath("/", "layout"); // every page: menus, home, sitemap and lists share this content
  return NextResponse.json({ success: true });
}
