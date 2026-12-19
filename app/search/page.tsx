import { publicAsset } from "../../lib/public-assets";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import type { Metadata } from "next";

import { Search, ArrowLeft, SearchX } from "lucide-react";

import { createPublicClient } from "../../lib/supabase/public";
import { getPublicSettings } from "../../lib/public-settings";
import { getArticleReadingTime } from "../../lib/article-content";

import SiteHeader from "../../components/public/SiteHeader";
import SiteLogo from "../../components/public/SiteLogo";
import SocialLinks from "../../components/public/SocialLinks";

type Props = {
  searchParams: Promise<{
    q?: string;
    page?: string;
  }>;
};

export const metadata: Metadata = {
  title: "Search articles | Kloptic",
  description:
    "Explore articles, ideas and discoveries on Kloptic.",
  robots: {
    index: false,
    follow: true,
  },
};

export default async function SearchPage({
  searchParams,
}: Props) {
  const params = await searchParams;

  const query =
    typeof params.q === "string"
      ? params.q.trim().slice(0, 100)
      : "";

  // REMOVE CHARACTERS THAT INTERFERE WITH POSTGREST FILTERS

  const safeQuery = query
    .replace(/[,%_()*"\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const settings = await getPublicSettings();

  const siteName = settings.site_name || "Kloptic";

  const supabase = createPublicClient();

  const pageSize = Math.min(
    50,
    Math.max(1, Number(settings.articles_per_page) || 10)
  );

  const requestedPage = Math.max(
    1,
    Number.parseInt(params.page || "1", 10) || 1
  );

  let articles: {
    id: string;
    title: string;
    slug: string;
    excerpt: string | null;
    category: string;
    cover_image: string | null;
    content: string;
    published_at: string | null;
    created_at: string;
  }[] = [];

  let totalResults = 0;
  let totalPages = 1;
  let currentPage = 1;
  let searchError = false;

  // SEARCH PUBLISHED ARTICLES

  if (safeQuery) {
    const filter = [
      `title.ilike.%${safeQuery}%`,
      `excerpt.ilike.%${safeQuery}%`,
      `category.ilike.%${safeQuery}%`,
      `content.ilike.%${safeQuery}%`,
    ].join(",");

    const { count, error: countError } = await supabase
      .from("articles")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("status", "published")
      .or(filter);

    if (countError) {
      searchError = true;

      console.error(
        "Search count failed:",
        countError.message
      );
    } else {
      totalResults = count || 0;

      totalPages = Math.max(
        1,
        Math.ceil(totalResults / pageSize)
      );

      currentPage = Math.min(
        requestedPage,
        totalPages
      );

      const from = (currentPage - 1) * pageSize;
      const to = from + pageSize - 1;

      const { data, error } = await supabase
        .from("articles")
        .select(
          "id, title, slug, excerpt, category, cover_image, content, published_at, created_at"
        )
        .eq("status", "published")
        .or(filter)
        .order("published_at", {
          ascending: false,
          nullsFirst: false,
        })
        .order("created_at", {
          ascending: false,
        })
        .order("id", {
          ascending: false,
        })
        .range(from, to);

      if (error) {
        searchError = true;

        console.error(
          "Article search failed:",
          error.message
        );
      } else {
        articles = data || [];
      }
    }
  }

  function pageLink(page: number) {
    return `/search?q=${encodeURIComponent(query)}&page=${page}`;
  }

  return (
    <main className="kloptic-public">

      <SiteHeader settings={settings} />

      {/* SEARCH HERO */}

      <section className="search-page-hero">

        <div className="search-page-inner">

          <Link
            href="/"
            className="search-back-link"
          >
            <ArrowLeft size={16} />

            Back to homepage
          </Link>

          <span className="eyebrow">
            EXPLORE OUR PUBLICATION
          </span>

          <h1>
            Search stories<span>.</span>
          </h1>

          <p>
            Find insights, ideas and discoveries
            that matter to you.
          </p>

          <form
            action="/search"
            method="GET"
            className="public-search-form search-page-form"
          >
            <Search size={21} />

            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Search for an article..."
              aria-label="Search articles"
              maxLength={100}
              required
            />

            <button type="submit">
              Search
            </button>
          </form>

        </div>

      </section>

      {/* SEARCH RESULTS */}

      <section className="section search-results-section">

        <div className="section-heading">

          <div>

            <span className="eyebrow">
              DISCOVER SOMETHING NEW
            </span>

            <h2>
              Search results<span>.</span>
            </h2>

            {query && !searchError && (
              <p>
                {totalResults}{" "}
                {totalResults === 1
                  ? "result"
                  : "results"}{" "}
                for &quot;{query}&quot;
              </p>
            )}

          </div>

        </div>

        {/* DATABASE ERROR */}

        {searchError && (
          <div className="search-empty-state">

            <SearchX size={40} />

            <h3>
              Search temporarily unavailable
            </h3>

            <p>
              Please try again in a moment.
            </p>

            <Link
              href={pageLink(1)}
              className="primary-button"
            >
              Try again
            </Link>

          </div>
        )}

        {/* EMPTY SEARCH */}

        {!safeQuery && (
          <div className="search-empty-state">

            <Search size={40} />

            <h3>
              What would you like to discover?
            </h3>

            <p>
              Enter a keyword above to explore
              our published articles.
            </p>

            <Link
              href="/#latest"
              className="primary-button"
            >
              Browse latest articles
            </Link>

          </div>
        )}

        {/* NO RESULTS */}

        {safeQuery &&
          !searchError &&
          articles.length === 0 && (

            <div className="search-empty-state">

              <SearchX size={40} />

              <h3>
                No matching articles
              </h3>

              <p>
                Try a different keyword or explore
                another topic.
              </p>

              <Link
                href="/#categories"
                className="primary-button"
              >
                Explore topics
              </Link>

            </div>

          )}

        {/* ARTICLE RESULTS */}

        <div className="search-results-list">

          {articles.map((article) => (

            <article
              key={article.id}
              className="latest-card search-result-card"
            >

              <Link
                href={`/articles/${article.slug}`}
                className="latest-image"
              >

                {article.cover_image ? (

                  <img
                    src={publicAsset(article.cover_image) || undefined}
                    alt={article.title}
                    loading="lazy"
                  />

                ) : (

                  <div className="h-full bg-[#142943] text-white flex items-center justify-center">

                    {siteName.toUpperCase()}.

                  </div>

                )}

              </Link>

              <div className="latest-content">

                <span className="article-category">

                  {article.category}

                </span>

                <h3>

                  <Link
                    href={`/articles/${article.slug}`}
                  >
                    {article.title}
                  </Link>

                </h3>

                <p className="search-result-excerpt">

                  {article.excerpt}

                </p>

                <div className="article-meta">

                  <span>

                    {new Date(
                      article.published_at ||
                        article.created_at
                    ).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}

                  </span>

                  <span>

                    {getArticleReadingTime(
                      article.content
                    )}{" "}
                    min read

                  </span>

                </div>

              </div>

            </article>

          ))}

        </div>

        {/* SEARCH PAGINATION */}

        {!searchError && totalPages > 1 && (

          <nav
            className="search-pagination"
            aria-label="Search results pagination"
          >

            {currentPage > 1 ? (

              <Link href={pageLink(currentPage - 1)}>
                ← Previous
              </Link>

            ) : (

              <span className="pagination-disabled">
                ← Previous
              </span>

            )}

            <span className="pagination-info">

              Page {currentPage} of {totalPages}

            </span>

            {currentPage < totalPages ? (

              <Link href={pageLink(currentPage + 1)}>
                Next →
              </Link>

            ) : (

              <span className="pagination-disabled">
                Next →
              </span>

            )}

          </nav>

        )}

      </section>

      {/* WEBSITE FOOTER */}

      <footer className="site-footer">

        <div className="footer-main">

          <div>

            <SiteLogo
              siteName={siteName}
              logoUrl={settings.logo_url}
              footer
            />

            <p>
              {settings.tagline}
              <br />
              {settings.site_description}
            </p>

            <SocialLinks settings={settings} />

          </div>

          <div className="footer-links">

            <strong>Explore</strong>

            <Link href="/">Home</Link>

            <Link href="/#featured">
              Featured stories
            </Link>

            <Link href="/#latest">
              Latest articles
            </Link>

            <Link href="/#categories">
              Categories
            </Link>

          </div>

          <div className="footer-links">

            <strong>Information</strong>

            <Link href="/about">
              About us
            </Link>

            <Link href="/contact">Contact</Link>
            <Link href="/terms">Terms and Conditions</Link>

            <Link href="/editorial-policy">Editorial policy</Link>
            <Link href="/privacy">
              Privacy policy
            </Link>

          </div>

        </div>

        <div className="footer-bottom">

          <span>
            © 2026{" "}
            {siteName.toUpperCase()}.
            All rights reserved.
          </span>

          <span>
            {settings.tagline}
          </span>

        </div>

      </footer>

    </main>
  );
}
