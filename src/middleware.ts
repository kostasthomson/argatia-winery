import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

/**
 * Next.js middleware:
 * 1. i18n locale routing — redirects / → /el (or /en based on Accept-Language)
 * 2. /admin/login only: per-IP rate limit on page loads and noindex header.
 *    Other admin routes are excluded; they use their own auth guard
 *    (Firebase Auth, client-side).
 */
const intlMiddleware = createMiddleware(routing);

// ---------------------------------------------------------------------------
// /admin/login rate limit: 20 requests per IP per minute, in-memory.
// Per-instance only (serverless instances do not share it), so it is a speed
// bump against enumeration/scraping, not the security boundary. The real guard
// is Firebase Auth (its own failed-attempt throttling) plus the owner-UID
// Firestore/Storage rules.
// ---------------------------------------------------------------------------
const LOGIN_LIMIT = 20;
const LOGIN_WINDOW_MS = 60_000;
const hits = new Map<string, { count: number; resetAt: number }>();

function loginRateLimit(ip: string): number {
  const now = Date.now();
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (now >= v.resetAt) hits.delete(k);
  }
  const entry = hits.get(ip);
  if (!entry || now >= entry.resetAt) {
    hits.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
    return 0;
  }
  entry.count += 1;
  return entry.count > LOGIN_LIMIT ? Math.ceil((entry.resetAt - now) / 1000) : 0;
}

export default function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === "/admin/login") {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      request.headers.get("x-real-ip") ??
      "unknown";
    const retryAfter = loginRateLimit(ip);
    if (retryAfter > 0) {
      return new NextResponse("Too many requests", {
        status: 429,
        headers: {
          "Retry-After": String(retryAfter),
          "X-Robots-Tag": "noindex, nofollow",
        },
      });
    }
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }
  return intlMiddleware(request);
}

export const config = {
  // Exclude: API routes, Next.js internals, static assets, and /admin/** (except /admin/login)
  matcher: [
    "/admin/login",
    "/((?!api|admin|_next/static|_next/image|favicon.ico|images|robots.txt|sitemap.xml|llms.txt|llms-full.txt|opengraph-image|twitter-image).*)",
  ],
};
