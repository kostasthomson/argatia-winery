import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

/**
 * Next.js middleware:
 * 1. i18n locale routing — redirects / → /el (or /en based on Accept-Language)
 * 2. Admin subdomain routing, noindex header, and a per-IP rate limit on the
 *    login page. Admin routes use their own auth guard (Firebase Auth,
 *    client-side).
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

/**
 * The admin panel is served from a subdomain of the brand domain
 * (admin.<domain>), the same Next app behind the same deployment:
 *  - admin.<domain>/x      → rewritten to /admin/x (noindex)
 *  - <domain>/admin/...    → redirected to the admin subdomain in production
 *  - localhost / *.vercel.app previews keep working at /admin
 * Override the host with NEXT_PUBLIC_ADMIN_HOST if the subdomain is not "admin.".
 */
function hostParts() {
  const site = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://argatia.gr");
  const root = site.hostname.replace(/^www\./, "");
  return { root, adminHost: process.env.NEXT_PUBLIC_ADMIN_HOST ?? `admin.${root}` };
}

const noindex = (res: NextResponse) => {
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
};

function loginGuard(request: NextRequest): NextResponse | null {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";
  const retryAfter = loginRateLimit(ip);
  if (retryAfter === 0) return null;
  return noindex(
    new NextResponse("Too many requests", {
      status: 429,
      headers: { "Retry-After": String(retryAfter) },
    }),
  );
}

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = (request.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const { root, adminHost } = hostParts();

  // Admin subdomain: everything is the admin app.
  if (host === adminHost) {
    const target = pathname.startsWith("/admin") ? pathname : `/admin${pathname === "/" ? "" : pathname}`;
    if (target === "/admin/login") {
      const limited = loginGuard(request);
      if (limited) return limited;
    }
    const url = request.nextUrl.clone();
    url.pathname = target;
    return noindex(NextResponse.rewrite(url));
  }

  // Public domain: /admin belongs on the subdomain.
  if (pathname.startsWith("/admin")) {
    if (host === root || host === `www.${root}`) {
      const url = request.nextUrl.clone();
      url.protocol = "https";
      url.host = adminHost;
      url.port = "";
      url.pathname = pathname.replace(/^\/admin/, "") || "/";
      return NextResponse.redirect(url, 308);
    }
    // localhost and preview deployments: serve in place
    if (pathname === "/admin/login") {
      const limited = loginGuard(request);
      if (limited) return limited;
    }
    return noindex(NextResponse.next());
  }

  return intlMiddleware(request);
}

export const config = {
  // Everything except API routes, Next.js internals and static assets.
  // /admin and the admin subdomain are handled inside the middleware.
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|images|robots.txt|sitemap.xml|llms.txt|llms-full.txt|opengraph-image|twitter-image).*)",
  ],
};
