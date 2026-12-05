import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

import { absoluteUrl } from "../lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      global: {
        fetch: (input, init) =>
          fetch(input, {
            ...init,
            next: { revalidate: 3600 },
          }),
      },
    }
  );

  const pages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/") },
    { url: absoluteUrl("/about") },
    { url: absoluteUrl("/contact") },
    { url: absoluteUrl("/privacy") },
    { url: absoluteUrl("/terms") },
  ];

  const batchSize = 500;
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from("articles")
      .select("id, slug, published_at, updated_at")
      .eq("status", "published")
      .order("id", { ascending: true })
      .range(from, from + batchSize - 1);

    if (error) {
      throw new Error("Unable to generate sitemap.");
    }

    if (!data?.length) break;

    for (const article of data) {
      if (!article.slug) continue;

      const lastModified =
        article.updated_at || article.published_at;

      pages.push({
        url: absoluteUrl(
          `/articles/${encodeURIComponent(article.slug)}`
        ),
        ...(lastModified && { lastModified }),
      });
    }

    if (data.length < batchSize) break;

    from += batchSize;
  }

  return pages;
}
