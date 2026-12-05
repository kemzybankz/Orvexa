import type { Metadata } from "next";

export function getSiteUrl() {
  return (
    process.env.SITE_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");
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
