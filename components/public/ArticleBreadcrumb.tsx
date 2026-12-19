import Link from "next/link";
import { absoluteUrl } from "../../lib/seo";
import { getCategories } from "../../lib/categories";
import { createPublicClient } from "../../lib/supabase/public";

type Props = {
  category: string;
  title: string;
  slug: string;
};

export default async function ArticleBreadcrumb({
  category,
  title,
  slug,
}: Props) {
  const categories = await getCategories(
    createPublicClient()
  );

  const topic = categories.find(
    (item) => item.name === category
  );

  const items = [
    { name: "Home", url: "/" },
    ...(topic
      ? [{
          name: topic.name,
          url: `/category/${encodeURIComponent(topic.slug)}`,
        }]
      : []),
    {
      name: title,
      url: `/articles/${encodeURIComponent(slug)}`,
    },
  ];

  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.url),
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(data).replace(/</g, "\\u003c"),
        }}
      />

      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-sm mb-6"
      >
        {items.map((item, index) => (
          <span
            key={item.url}
            className="inline-flex items-center gap-2"
          >
            {index > 0 && (
              <span aria-hidden="true" className="opacity-40">/</span>
            )}

            {index === items.length - 1 ? (
              <span aria-current="page" className="opacity-60">
                {item.name}
              </span>
            ) : (
              <Link
                href={item.url}
                className="text-[#c39a61] hover:underline"
              >
                {item.name}
              </Link>
            )}
          </span>
        ))}
      </nav>
    </>
  );
}
