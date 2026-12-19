import { publicAsset } from "../../../lib/public-assets";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";

import { getCategories, getCategoryBySlug } from "../../../lib/categories";
import { absoluteUrl, getRobots } from "../../../lib/seo";
import { createPublicClient } from "../../../lib/supabase/public";
import { getPublicSettings } from "../../../lib/public-settings";
import SiteLogo from "../../../components/public/SiteLogo";
import SiteHeader from "../../../components/public/SiteHeader";

const PAGE_SIZE = 12;

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    page?: string | string[];
  }>;
};

function getPageNumber(value?: string | string[]) {
  if (value === undefined) return 1;

  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    notFound();
  }

  const page = Number(value);

  if (!Number.isSafeInteger(page) || page > 100000) {
    notFound();
  }

  return page;
}

function categoryUrl(slug: string, page = 1) {
  const base = `/category/${encodeURIComponent(slug)}`;

  return page === 1
    ? base
    : `${base}?page=${page}`;
}

const getCategory = cache(async (slug: string) => {
  return getCategoryBySlug(createPublicClient(), slug);
});

const getArticles = cache(async (
  category: string,
  page: number
) => {
  const supabase = createPublicClient();

  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const { data, count, error } = await supabase
    .from("articles")
    .select(
      "id, title, slug, excerpt, cover_image, published_at",
      { count: "exact" }
    )
    .eq("category", category)
    .eq("status", "published")
    .order("published_at", {
      ascending: false,
      nullsFirst: false,
    })
    .order("id", { ascending: false })
    .range(from, to);

  if (error) {
    throw new Error(error.message);
  }

  return {
    articles: data || [],
    total: count || 0,
  };
});

export async function generateMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const query = await searchParams;
  const page = getPageNumber(query.page);

  const category = await getCategory(slug);

  if (!category) notFound();

  const { total } = await getArticles(
    category.name,
    page
  );

  const totalPages = Math.max(
    1,
    Math.ceil(total / PAGE_SIZE)
  );

  if (page > totalPages) notFound();

  const title =
    page === 1
      ? `${category.name} Insights and Articles | Kloptic`
      : `${category.name} - Page ${page} | Kloptic`;

  const description =
    category.description ||
    `Explore the latest ${category.name} articles, insights and guides on Kloptic.`;

  const url = absoluteUrl(
    categoryUrl(category.slug, page)
  );

  return {
    title,
    description,
    robots: getRobots(total === 0),

    alternates: {
      canonical: url,
    },

    openGraph: {
      title,
      description,
      url,
      siteName: "Kloptic",
      type: "website",
    },

    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: Props) {
  const { slug } = await params;
  const query = await searchParams;
  const page = getPageNumber(query.page);

  const category = await getCategory(slug);

  if (!category) notFound();

  if (query.page === "1") {
    redirect(categoryUrl(category.slug));
  }

  const [
    { articles, total },
    settings,
    categories,
  ] = await Promise.all([
    getArticles(category.name, page),
    getPublicSettings(),
    getCategories(createPublicClient()),
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(total / PAGE_SIZE)
  );

  if (page > totalPages) notFound();

  const description =
    category.description ||
    `Explore the latest ${category.name} articles, insights and guides on Kloptic.`;

  const visiblePages = Array.from(
    new Set([
      1,
      page - 2,
      page - 1,
      page,
      page + 1,
      page + 2,
      totalPages,
    ])
  )
    .filter((number) => number >= 1 && number <= totalPages)
    .sort((a, b) => a - b);

  const breadcrumbItems = [
    {
      name: "Home",
      url: absoluteUrl("/"),
    },
    {
      name: category.name,
      url: absoluteUrl(categoryUrl(category.slug)),
    },
    ...(page > 1
      ? [{
          name: `Page ${page}`,
          url: absoluteUrl(categoryUrl(category.slug, page)),
        }]
      : []),
  ];

  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <main className="kloptic-public min-h-screen">

      <SiteHeader settings={settings} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbs).replace(/</g, "\\u003c"),
        }}
      />

      <section className="max-w-[1200px] mx-auto px-6 py-12">

        <nav aria-label="Breadcrumb" className="text-sm mb-8">

          <Link href="/" className="text-[#c39a61]">
            Home
          </Link>

          <span className="mx-3">/</span>

          {page > 1 ? (
            <>
              <Link
                href={categoryUrl(category.slug)}
                className="text-[#c39a61]"
              >
                {category.name}
              </Link>

              <span className="mx-3">/</span>

              <span aria-current="page">
                Page {page}
              </span>
            </>
          ) : (
            <span aria-current="page">
              {category.name}
            </span>
          )}

        </nav>

        <div className="border-b border-[#c39a61]/30 pb-8 mb-10">

          <span className="text-xs uppercase tracking-[0.25em] text-[#c39a61]">
            Explore Kloptic
          </span>

          <h1 className="text-4xl md:text-6xl font-bold mt-4 mb-5">
            {category.name}
          </h1>

          <p className="text-lg opacity-75 max-w-3xl leading-relaxed">
            {description}
          </p>

          <p className="text-sm opacity-60 mt-4">
            {total} published articles

            {totalPages > 1 &&
              ` | Page ${page} of ${totalPages}`}
          </p>

        </div>

        <div className="flex flex-wrap gap-3 mb-12">

          {categories.map((item) => (
            <Link
              key={item.slug}
              href={categoryUrl(item.slug)}
              aria-current={item.slug === slug ? "page" : undefined}
              className={`px-4 py-2 rounded-full text-sm border border-[#c39a61]/30 ${
                item.slug === slug
                  ? "bg-[#c39a61] text-[#101a2c]"
                  : "hover:border-[#c39a61]"
              }`}
            >
              {item.name}
            </Link>
          ))}

        </div>

        {articles.length === 0 ? (

          <p className="py-12 opacity-70">
            More articles are coming soon.
          </p>

        ) : (

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

            {articles.map((article) => (

              <article
                key={article.id}
                className="rounded-2xl overflow-hidden border border-[#c39a61]/20"
              >

                <Link href={`/articles/${encodeURIComponent(article.slug)}`}>

                  {article.cover_image && (
                    <img
                      src={publicAsset(article.cover_image) || undefined}
                      alt={article.title}
                      loading="lazy"
                      className="w-full aspect-video object-cover"
                    />
                  )}

                  <div className="p-6">

                    <span className="text-xs uppercase tracking-wider text-[#c39a61]">
                      {category.name}
                    </span>

                    <h2 className="text-xl font-bold mt-3 mb-3">
                      {article.title}
                    </h2>

                    <p className="text-sm opacity-70 leading-relaxed">
                      {article.excerpt}
                    </p>

                    <span className="inline-block mt-5 text-sm font-semibold text-[#c39a61]">
                      Read article &rarr;
                    </span>

                  </div>

                </Link>

              </article>

            ))}

          </div>

        )}

        {totalPages > 1 && (

          <div className="mt-14">

            <p className="text-center text-sm opacity-60 mb-6">
              Showing {(page - 1) * PAGE_SIZE + 1}-
              {Math.min(page * PAGE_SIZE, total)} of {total} articles
            </p>

            <nav
              aria-label="Category pagination"
              className="flex flex-wrap items-center justify-center gap-3"
            >

              {page > 1 && (
                <Link
                  href={categoryUrl(slug, page - 1)}
                  className="px-4 py-3 rounded-lg border border-[#c39a61]/30 hover:border-[#c39a61]"
                >
                  &larr; Previous
                </Link>
              )}

              {visiblePages.map((number, index) => (

                <div key={number} className="flex items-center gap-3">

                  {index > 0 &&
                    number - visiblePages[index - 1] > 1 && (
                      <span className="opacity-50">...</span>
                    )}

                  {number === page ? (
                    <span
                      aria-current="page"
                      className="px-4 py-3 rounded-lg bg-[#c39a61] text-[#101a2c] font-bold"
                    >
                      {number}
                    </span>
                  ) : (
                    <Link
                      href={categoryUrl(slug, number)}
                      aria-label={`Page ${number}`}
                      className="px-4 py-3 rounded-lg border border-[#c39a61]/30 hover:border-[#c39a61]"
                    >
                      {number}
                    </Link>
                  )}

                </div>

              ))}

              {page < totalPages && (
                <Link
                  href={categoryUrl(slug, page + 1)}
                  className="px-4 py-3 rounded-lg border border-[#c39a61]/30 hover:border-[#c39a61]"
                >
                  Next &rarr;
                </Link>
              )}

            </nav>

          </div>

        )}

      </section>
      <footer className="site-footer">
        <div className="footer-main">
          <div><SiteLogo siteName={settings.site_name || "Kloptic"} logoUrl={settings.logo_url} footer /><p>{settings.tagline}</p></div>
          <div className="footer-links"><strong>Explore</strong><Link href="/">Home</Link><Link href="/#latest">Latest articles</Link><Link href="/#categories">Categories</Link></div>
          <div className="footer-links"><strong>Information</strong><Link href="/about">About us</Link><Link href="/contact">Contact</Link><Link href="/editorial-policy">Editorial policy</Link><Link href="/privacy">Privacy policy</Link><Link href="/terms">Terms and Conditions</Link></div>
        </div>
      </footer>
    </main>
  );
}
