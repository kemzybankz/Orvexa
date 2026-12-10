import { getPublicSettings } from "../../lib/public-settings";

export async function GET(request: Request) {
  const settings = await getPublicSettings();

  if (settings.favicon_url) {
    try {
      const url = new URL(settings.favicon_url, request.url);

      if (
        url.protocol === "https:" ||
        url.protocol === "http:"
      ) {
        return Response.redirect(url, 302);
      }
    } catch {
      // Use the default favicon below.
    }
  }

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64">
      <rect width="64" height="64"
        rx="14" fill="#142943"/>
      <text x="29" y="45"
        font-family="Georgia, serif"
        font-size="38"
        font-weight="bold"
        text-anchor="middle"
        fill="#ffffff">K</text>
      <circle cx="49" cy="45"
        r="4" fill="#c39a61"/>
    </svg>
  `;

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "no-store",
    },
  });
}