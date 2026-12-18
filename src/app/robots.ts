import type { MetadataRoute } from "next";
import { SITE_URL as BASE_URL } from "@/lib/site";

/** Search and AI crawlers that are explicitly welcome on the public site. */
const AI_CRAWLERS = ["GPTBot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot", "Google-Extended"];
const PRIVATE = ["/admin", "/api/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      // Crawlers with their own group ignore the "*" group, so repeat the disallows.
      { userAgent: AI_CRAWLERS, allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
