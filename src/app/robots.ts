import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // Inboxes and conversations are private. Send pages stay crawlable so link
    // previews work, but each one carries noindex, so they never show in search.
    rules: [{ userAgent: "*", allow: "/", disallow: ["/inbox", "/t/", "/api/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
