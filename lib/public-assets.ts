import bundledAssets from "./bundled-assets.json";
const paths = new Set(bundledAssets);
export function publicAsset(url: string): string;
export function publicAsset(url: string | null | undefined): string | null | undefined;
export function publicAsset(url: string | null | undefined) {
  if (!url) return url;
  try {
    const parsed = new URL(url);
    if (parsed.origin === "https://orvexa-umber.vercel.app" &&
        !parsed.search && !parsed.hash && paths.has(parsed.pathname)) {
      return parsed.pathname;
    }
  } catch { /* Relative and non-URL values are unchanged. */ }
  return url;
}
