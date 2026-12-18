import { NextResponse, type NextRequest } from "next/server";
import { subscribe } from "@/lib/newsletter";
import { createRateLimiter } from "@/lib/rate-limit";

const limit = createRateLimiter(5, 60 * 60 * 1000);

/** POST /api/newsletter/subscribe  { email, locale, website (honeypot) } */
export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const rl = limit(ip);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: "Too many requests." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON." }, { status: 400 });
  }

  // Honeypot: fake success, nothing stored or sent
  if (typeof body.website === "string" && body.website.trim()) {
    return NextResponse.json({ success: true });
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ success: false, error: "Valid email required." }, { status: 422 });
  }
  const locale = body.locale === "en" ? "en" : "el";

  try {
    const result = await subscribe(email, locale);
    if (result === "failed" || result === "unconfigured") {
      return NextResponse.json({ success: false, error: "Could not subscribe." }, { status: result === "failed" ? 502 : 503 });
    }
    // Same answer whether or not the address was already subscribed (no enumeration)
    return NextResponse.json({ success: true, dryRun: result === "dry-run" || undefined });
  } catch (err) {
    console.error("[newsletter] subscribe failed", err);
    return NextResponse.json({ success: false, error: "Could not subscribe." }, { status: 502 });
  }
}
