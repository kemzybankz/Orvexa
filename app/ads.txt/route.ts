import { getPublicSettings } from "../../lib/public-settings";
import { normalizePublisherId } from "../../lib/advertising";

export async function GET() {
  const settings = await getPublicSettings();

  const publisherId = normalizePublisherId(
    settings.adsense_publisher_id
  );

  if (!publisherId) {
    return new Response(
      "# No advertising sellers configured.",
      {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const sellerId = publisherId.replace(/^ca-/, "");

  const content =
    `google.com, ${sellerId}, DIRECT, f08c47fec0942fa0`;

  return new Response(content + "\n", {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
