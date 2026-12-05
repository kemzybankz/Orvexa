import "server-only";

export type AdPlacement =
  | "home-banner"
  | "article-top"
  | "article-bottom"
  | "sidebar";

export function normalizePublisherId(value?: string | null) {
  const id = (value || "").trim();

  if (/^pub-\d{16}$/.test(id)) {
    return `ca-${id}`;
  }

  if (/^ca-pub-\d{16}$/.test(id)) {
    return id;
  }

  return null;
}

export function getAdSlot(placement: AdPlacement) {
  const slots: Record<AdPlacement, string | undefined> = {
    "home-banner": process.env.ADSENSE_HOME_BANNER_SLOT,
    "article-top": process.env.ADSENSE_ARTICLE_TOP_SLOT,
    "article-bottom": process.env.ADSENSE_ARTICLE_BOTTOM_SLOT,
    sidebar: process.env.ADSENSE_SIDEBAR_SLOT,
  };

  const slot = (slots[placement] || "").trim();

  return /^\d+$/.test(slot) ? slot : null;
}

export function isAdvertisingReady() {
  return (
    process.env.ADSENSE_LIVE_ENABLED === "true" &&
    process.env.ADSENSE_CONSENT_READY === "true" &&
    process.env.NODE_ENV === "production" &&
    (process.env.SITE_URL || "").startsWith("https://")
  );
}
