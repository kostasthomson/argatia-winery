import { NextResponse, type NextRequest } from "next/server";
import { confirm, statusPath } from "@/lib/newsletter";

export const dynamic = "force-dynamic";

/** GET /api/newsletter/confirm?id=…&t=…&l=el|en, then redirect to the localized result page */
export async function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  const id = p.get("id") ?? "";
  const t = p.get("t") ?? "";
  let locale: "el" | "en" = p.get("l") === "en" ? "en" : "el";
  let status: "confirmed" | "invalid" | "unsubscribed" = "invalid";
  try {
    const loc = await confirm(id, t); status = loc ? "confirmed" : "invalid"; if (loc) locale = loc;
  } catch (err) {
    console.error("[newsletter] confirm failed", err);
  }
  return NextResponse.redirect(new URL(statusPath(locale, status), request.url));
}
