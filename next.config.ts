import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Send <title>/<meta> in <head> for every user agent. Next 15.2+ otherwise streams metadata
  // into <body> for browsers, which hides the description from Lighthouse and some crawlers.
  htmlLimitedBots: /.*/,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "www.argatia.gr",
        pathname: "/**",
      },
    ],
  },
  async redirects() {
    // Old single wines page (pre phase 2) → localized Greek index. The English
    // /en/wines path is unchanged; /en/krasia is redirected by next-intl.
    // `permanent: true` sends 308 (the method-preserving form of 301).
    return [
      { source: "/el/wines", destination: "/el/krasia", permanent: true },
      { source: "/el/wines/:slug*", destination: "/el/krasia/:slug*", permanent: true },
      { source: "/en/krasia", destination: "/en/wines", permanent: true },
      { source: "/en/krasia/:slug*", destination: "/en/wines/:slug*", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        // Admin is never indexed (also set in middleware for /admin/login)
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self)",
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
