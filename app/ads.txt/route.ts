import { ADS_TXT_LINE } from "../../lib/adsense-account";

// A build-time response that cannot disappear when Supabase is unavailable.
export const dynamic = "force-static";

export function GET() {
  return new Response(ADS_TXT_LINE + "\n", {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
