import { publicAsset } from "../../lib/public-assets";
import { absoluteUrl } from "../../lib/seo";

type Props = {
  siteName?: string;
  article: {
    title: string;
    slug: string;
    excerpt?: string | null;
    author?: string | null;
    category?: string | null;
    cover_image?: string | null;
    published_at?: string | null;
    updated_at?: string | null;
    created_at?: string | null;
  };
};

export default function ArticleStructuredData({
  article,
  siteName = "Kloptic",
}: Props) {
  const url = absoluteUrl(
    `/articles/${encodeURIComponent(article.slug)}`
  );

  const author =
    article.author || "Kloptic Editorial";

  const data = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt || undefined,
    url,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    image: article.cover_image
      ? [absoluteUrl(publicAsset(article.cover_image))]
      : undefined,
    datePublished:
      article.published_at ||
      article.created_at ||
      undefined,
    dateModified:
      article.updated_at ||
      article.published_at ||
      article.created_at ||
      undefined,
    articleSection: article.category || undefined,
    inLanguage: "en",
    author: {
      "@type":
        author === "Kloptic Editorial"
          ? "Organization"
          : "Person",
      name: author,
      ...(author === "Kloptic Editorial" ? { url: absoluteUrl("/editorial-policy") } : {}),
    },
    publisher: {
      "@type": "Organization",
      name: siteName,
      url: absoluteUrl("/"),
    },
    isAccessibleForFree: true,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(
          /</g,
          "\\u003c"
        ),
      }}
    />
  );
}
