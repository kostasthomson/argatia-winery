import { NextResponse, type NextRequest } from "next/server";
import { unsubscribe, statusPath } from "@/lib/newsletter";

export const dynamic = "force-dynamic";

/** GET /api/newsletter/unsubscribe?id=…&t=…&l=el|en, then redirect to the localized result page */
export async function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  const id = p.get("id") ?? "";
  const t = p.get("t") ?? "";
  const locale: "el" | "en" = p.get("l") === "en" ? "en" : "el";
  let status: "confirmed" | "invalid" | "unsubscribed" = "invalid";
  try {
    status = (await unsubscribe(id, t)) ? "unsubscribed" : "invalid";
  } catch (err) {
    console.error("[newsletter] unsubscribe failed", err);
  }
  return NextResponse.redirect(new URL(statusPath(locale, status), request.url));
}
