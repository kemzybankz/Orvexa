import type { Metadata } from "next";

export function getSiteUrl() {
  const candidates = [
    process.env.SITE_URL,
    process.env.URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;

    try {
      const url = new URL(candidate.trim());

      if (
        url.protocol === "https:" ||
        url.protocol === "http:"
      ) {
        return url.origin;
      }
    } catch {
      continue;
    }
  }

  return process.env.NODE_ENV === "production"
    ? "https://klopticmedia.netlify.app"
    : "http://localhost:3000";
}

export function absoluteUrl(path = "/") {
  return new URL(path, `${getSiteUrl()}/`).toString();
}

export function isIndexingEnabled() {
  return (
    process.env.SEO_INDEXING_ENABLED === "true" &&
    getSiteUrl().startsWith("https://")
  );
}

export function getRobots(noIndex = false): Metadata["robots"] {
  const enabled = isIndexingEnabled() && !noIndex;

  return {
    index: enabled,
    follow: enabled,
    googleBot: {
      index: enabled,
      follow: enabled,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  };
}
