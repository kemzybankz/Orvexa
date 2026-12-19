import { createPublicClient } from "../../lib/supabase/public";
import { absoluteUrl } from "../../lib/seo";

export const dynamic = "force-dynamic";

function escapeXml(value: string | null | undefined) {
  return (value || "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const supabase = createPublicClient();

  const { data: articles, error } = await supabase
    .from("articles")
    .select(
      "title, slug, excerpt, category, author, published_at"
    )
    .eq("status", "published")
    .not("published_at", "is", null)
    .order("published_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("RSS generation failed:", error.message);

    return new Response("RSS feed temporarily unavailable", {
      status: 503,
      headers: {
        "Retry-After": "300",
      },
    });
  }

  const siteUrl = absoluteUrl("/");
  const feedUrl = absoluteUrl("/rss.xml");

  const items = (articles || [])
    .map((article) => {
      const articleUrl = absoluteUrl(
        `/articles/${encodeURIComponent(article.slug)}`
      );

      return `
        <item>
          <title>${escapeXml(article.title)}</title>
          <link>${escapeXml(articleUrl)}</link>
          <guid isPermaLink="true">${escapeXml(articleUrl)}</guid>
          <description>${escapeXml(article.excerpt)}</description>
          <dc:creator>${escapeXml(article.author || "Kloptic Editorial")}</dc:creator>
          <category>${escapeXml(article.category)}</category>
          <pubDate>${new Date(article.published_at).toUTCString()}</pubDate>
        </item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
  xmlns:atom="http://www.w3.org/2005/Atom"
  xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>Kloptic</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>Technology, artificial intelligence, digital safety, business, digital life and innovation.</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
    <ttl>60</ttl>
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=3600",
    },
  });
}
