import type { MetadataRoute } from "next";

import {
  absoluteUrl,
  isIndexingEnabled,
} from "../lib/seo";

export default function robots(): MetadataRoute.Robots {
  if (!isIndexingEnabled()) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/admin/",
        "/api/",
        "/search",
        "/newsletter/confirm",
        "/newsletter/unsubscribe",
        "/test-db",
      ],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
