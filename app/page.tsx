import { HomeTools } from "../components/tools/ToolCards";
import { publicAsset } from "../lib/public-assets";
import { absoluteUrl, getRobots } from "../lib/seo";
import Advertisement from "../components/public/Advertisement";
import { redirect, notFound } from "next/navigation";
import NewsletterSection from "../components/public/NewsletterSection";
/* eslint-disable @next/next/no-img-element */

import type { Metadata } from "next";
import Link from "next/link";

import { getPublicSettings } from "../lib/public-settings";
import { getArticleReadingTime } from "../lib/article-content";
import { createPublicClient } from "../lib/supabase/public";
import { getCategories, type Category } from "../lib/categories";

import SiteHeader from "../components/public/SiteHeader";
import SiteLogo from "../components/public/SiteLogo";
import SocialLinks from "../components/public/SocialLinks";
import Pagination from "../components/public/Pagination";

// ARTICLE TYPE

type Article = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  category: string;
  cover_image: string | null;
  featured: boolean;
  published_at: string | null;
  created_at: string;
};

// READING TIME

function getReadingTime(content: string) {
  return `${getArticleReadingTime(content)} min read`;
}

// FORMAT ARTICLE DATE

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// HOMEPAGE PROPS

type HomeProps = {
  searchParams: Promise<{
    category?: string;
    page?: string;
  }>;
};

// DYNAMIC SEO METADATA

export async function generateMetadata({ searchParams }: HomeProps): Promise<Metadata> {
  const params = await searchParams;
  const page = Number(params.page || 1);
  const path = Number.isSafeInteger(page) && page > 1 ? "/?page=" + page : "/";
  const settings = await getPublicSettings();

  return {
    alternates: {
      canonical: absoluteUrl(path),
    },

    robots: getRobots(),

    title: page > 1 ? `Latest articles – Page ${page} | Kloptic` : settings.meta_title || settings.site_name,

    description:
      settings.meta_description ||
      settings.site_description,

    openGraph: {
      title: settings.meta_title || settings.site_name,

      description:
        settings.meta_description ||
        settings.site_description,

      siteName: settings.site_name,

      type: "website",
    },
  };
}

// HOMEPAGE

export default async function Home({
  searchParams,
}: HomeProps) {
  const params = await searchParams;

  const supabase = createPublicClient();

  // FETCH WEBSITE SETTINGS

  const settings = await getPublicSettings();

  const siteName = settings.site_name || "Kloptic";

  // ARTICLES PER PAGE FROM ADMIN SETTINGS

  const pageSize = Math.min(
    50,
    Math.max(
      1,
      Math.floor(Number(settings.articles_per_page)) || 10
    )
  );

  // GET REQUESTED PAGE NUMBER

  const requestedPage = Math.max(
    1,
    Number.parseInt(
      typeof params.page === "string"
        ? params.page
        : "1",
      10
    ) || 1
  );

  // FETCH ACTIVE CATEGORIES

  let categories: Category[] = [];

  let categoryError = false;

  try {
    categories = await getCategories(supabase);

  } catch (error) {
    console.error(
      "Unable to load categories:",
      error
    );

    categoryError = true;
  }

  // VALIDATE SELECTED CATEGORY

  const requestedCategory =
    typeof params.category === "string"
      ? params.category.trim()
      : "";

  const selectedCategory = categories.find(
    (item) => item.name === requestedCategory
  );

  if (selectedCategory) {
    redirect(`/category/${encodeURIComponent(selectedCategory.slug)}${requestedPage > 1 ? "?page=" + requestedPage : ""}`);
  }
  if (params.category && !categoryError) notFound();
  if (params.page && (!/^[1-9]\d*$/.test(params.page) || !Number.isSafeInteger(Number(params.page)))) notFound();
  if (params.page === "1") redirect("/");
  const category = "";

  // REUSABLE ARTICLE DATABASE QUERY

  function getArticleQuery() {
    let query = supabase
      .from("articles")
      .select(
        "id, title, slug, excerpt, content, category, cover_image, featured, published_at, created_at"
      )
      .eq("status", "published")
      .order("published_at", {
        ascending: false,
        nullsFirst: false,
      })
      .order("created_at", {
        ascending: false,
      })
      .order("id", {
        ascending: false,
      });

    if (category) {
      query = query.eq("category", category);
    }

    return query;
  }

  // COUNT ALL MATCHING PUBLISHED ARTICLES

  let countQuery = supabase
    .from("articles")
    .select("id", {
      count: "exact",
      head: true,
    })
    .eq("status", "published");

  if (category) {
    countQuery = countQuery.eq(
      "category",
      category
    );
  }

  // FETCH ARTICLE COUNT AND FEATURED ARTICLES

  const [countResult, featuredResult] =
    await Promise.all([
      countQuery,
      getArticleQuery()
        .eq("featured", true)
        .limit(3),
    ]);

  const totalResults = countResult.count || 0;

  const totalPages = Math.max(
    1,
    Math.ceil(totalResults / pageSize)
  );

  // PREVENT INVALID PAGE NUMBERS

  if (!countResult.error && requestedPage > totalPages) notFound();
  const currentPage = Math.min(requestedPage, totalPages);

  // CALCULATE DATABASE RANGE

  const from = (currentPage - 1) * pageSize;

  const to = from + pageSize - 1;

  // FETCH ONLY ARTICLES FOR THE CURRENT PAGE

  const latestResult = await getArticleQuery()
    .range(from, to);

  const latestArticles: Article[] =
    latestResult.data || [];

  const featuredArticles: Article[] =
    featuredResult.data || [];

  const error =
    countResult.error || latestResult.error;

  const featuredError = featuredResult.error;

  if (error) {
    console.error(
      "Unable to load articles:",
      error.message
    );
  }

  if (featuredError) {
    console.error(
      "Unable to load featured articles:",
      featuredError.message
    );
  }

  return (
    <main className="kloptic-public">

      {/* REUSABLE WEBSITE HEADER */}

      <SiteHeader settings={settings} />

      {/* HERO SECTION */}

      <section className="hero">

        <div className="hero-inner">

          <div className="hero-content">

            <span className="eyebrow">
              INDEPENDENT DIGITAL PUBLICATION
            </span>

            <h1>
              Ideas that move
              <br />
              the world <span>forward.</span>
            </h1>

            <p>
              {settings.meta_description ||
                "Discover insights, technology, ideas and opportunities shaping the world around us."}
            </p>

            <a
              href="#featured"
              className="primary-button"
            >
              Discover our stories <span>→</span>
            </a>

            <div className="hero-note">

              <span className="live-dot" />

              Curiosity starts here. Knowledge takes you further.

            </div>

          </div>

          <div className="hero-image">

            <img
              src="https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1200"
              alt="Modern technology and innovation"
            />

            <div className="image-caption">

              <span>
                THE FUTURE OF INNOVATION
              </span>

              <strong>
                Explore what comes next.
              </strong>

            </div>

          </div>

        </div>

      </section>

      {/* DYNAMIC CATEGORY NAVIGATION */}

      <div
        className="category-strip"
        id="categories"
      >

        <span className="category-label">
          EXPLORE TOPICS
        </span>

        {/* ALL TOPICS */}

        <Link
          href="/#latest"
          aria-current={
            !category ? "page" : undefined
          }
          style={
            !category
              ? {
                  color: "var(--gold)",
                  fontWeight: 700,
                }
              : undefined
          }
        >
          All topics
        </Link>

        {/* ACTIVE CATEGORIES */}

        {categories.map((item) => (

          <Link
            key={item.id}
            href={`/category/${encodeURIComponent(item.slug)}`}
            aria-current={
              category === item.name
                ? "page"
                : undefined
            }
            style={
              category === item.name
                ? {
                    color: "var(--gold)",
                    fontWeight: 700,
                  }
                : undefined
            }
          >

            {item.name} <span>↗</span>

          </Link>

        ))}

        {/* CATEGORY ERROR */}

        {categoryError && (

          <small className="text-slate-500">
            Topics are temporarily unavailable.
          </small>

        )}

      </div>

      {!category && currentPage === 1 && <HomeTools />}

      {/* FEATURED ARTICLES */}

      <section
        className="section featured-section"
        id="featured"
      >

        <div className="section-heading">

          <div>

            <span className="eyebrow">
              HANDPICKED FOR YOU
            </span>

            <h2>
              Featured stories<span>.</span>
            </h2>

            <p>
              Ideas and stories worth your attention.
            </p>

          </div>

          <a
            href="#latest"
            className="text-link"
          >
            Explore all stories →
          </a>

        </div>

        <div className="featured-grid">

          {featuredArticles.map((article, index) => (

            <article
              className="featured-card"
              key={article.id}
            >

              {/* FEATURED IMAGE */}

              <Link
                href={`/articles/${article.slug}`}
                className="card-image"
              >

                {article.cover_image ? (

                  <img
                    src={publicAsset(article.cover_image) || undefined}
                    alt={article.title}
                  />

                ) : (

                  <div className="h-full bg-[#142943] text-white flex items-center justify-center">

                    {siteName.toUpperCase()}.

                  </div>

                )}

                {index === 0 && (

                  <span className="featured-tag">
                    EDITOR&apos;S PICK
                  </span>

                )}

              </Link>

              {/* FEATURED CARD CONTENT */}

              <div className="card-content">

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

                <p>{article.excerpt}</p>

                <div className="article-meta">

                  <span>

                    {formatDate(
                      article.published_at ||
                        article.created_at
                    )}

                  </span>

                  <span>

                    {getReadingTime(article.content)}

                  </span>

                </div>

              </div>

            </article>

          ))}

        </div>

        {/* FEATURED ERROR */}

        {featuredError && (

          <p className="text-slate-500 py-[30px]">

            Featured stories are temporarily unavailable.

          </p>

        )}

        {/* EMPTY FEATURED STATE */}

        {!featuredError &&
          featuredArticles.length === 0 && (

            <p className="text-slate-500 py-[30px]">

              No featured stories available yet.

            </p>

          )}

      </section>

      {/* BANNER ADVERTISEMENT */}

      <Advertisement placement="home-banner" className="section" />

      {/* LATEST ARTICLES */}

      <section
        className="section latest-section"
        id="latest"
      >

        <div className="section-heading">

          <div>

            <span className="eyebrow">
              STAY INFORMED
            </span>

            <h2>

              {category || "Latest articles"}

              <span>.</span>

            </h2>

            <p>

              Fresh perspectives, useful knowledge and new discoveries.

            </p>

          </div>

          <a
            href="#categories"
            className="text-link"
          >
            Browse topics →
          </a>

        </div>

        <div className="latest-layout">

          <div className="latest-list">

            {/* DATABASE ERROR */}

            {error && (

              <p className="text-slate-500">

                Stories are temporarily unavailable.
                Please try again later.

              </p>

            )}

            {/* INVALID OR INACTIVE CATEGORY */}

            {!categoryError &&
              requestedCategory &&
              !selectedCategory && (

                <p className="text-slate-500 text-sm mb-[20px]">

                  This topic is currently unavailable.
                  Showing articles from all topics.

                </p>

              )}

            {/* EMPTY ARTICLE STATE */}

            {!error &&
              latestArticles.length === 0 && (

                <div className="py-[40px]">

                  <h3 className="text-xl font-bold">

                    No articles available

                  </h3>

                  <p className="text-slate-500 mt-[10px]">

                    {category
                      ? `New stories about ${category} will appear here once published.`
                      : "New stories will appear here once published."}

                  </p>

                  <Link
                    href="/#latest"
                    className="inline-block text-[#c39a61] mt-[15px]"
                  >
                    View all topics →
                  </Link>

                </div>

              )}

            {/* LATEST ARTICLE CARDS */}

            {latestArticles.map((article) => (

              <article
                className="latest-card"
                key={article.id}
              >

                {/* ARTICLE IMAGE */}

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

                {/* ARTICLE DETAILS */}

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

                  <div className="article-meta">

                    <span>

                      {formatDate(
                        article.published_at ||
                          article.created_at
                      )}

                    </span>

                    <span>

                      {getReadingTime(article.content)}

                    </span>

                  </div>

                </div>

              </article>

            ))}

            {/* DATABASE-POWERED PAGINATION */}

            {!error && totalResults > 0 && (

              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalResults={totalResults}
                pageSize={pageSize}
                category={category}
              />

            )}

          </div>

          {/* SIDEBAR */}

          <aside className="sidebar">

            <Advertisement placement="sidebar" />

            <div className="sidebar-card">

              <span className="eyebrow">

                ABOUT {siteName.toUpperCase()}

              </span>

              <h3>

                Knowledge opens new possibilities.

              </h3>

              <p>

                {settings.site_description ||
                  "We explore the ideas, tools and discoveries that help people understand a changing world."}

              </p>

              <a
                href="/about"
                className="text-link"
              >
                Discover our story →
              </a>

            </div>

          </aside>

        </div>

      </section>

      {/* DYNAMIC NEWSLETTER SECTION */}

      {settings.newsletter_enabled && (

        <NewsletterSection siteName={siteName} />

      )}

      {/* DYNAMIC WEBSITE FOOTER */}

      <footer
        className="site-footer"
        id="about"
      >

        <div className="footer-main">

          {/* WEBSITE BRAND INFORMATION */}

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

          {/* EXPLORE LINKS */}

          <div className="footer-links">

            <strong>
              Explore
            </strong>

            <Link href="/tools">Free tools</Link>
            <a href="#featured">

              Featured stories

            </a>

            <a href="#latest">

              Latest articles

            </a>

            <a href="#categories">

              Categories

            </a>

          </div>

          {/* INFORMATION LINKS */}

          <div className="footer-links">

            <strong>
              Information
            </strong>

            <a href="/about">

              About us

            </a>

            <Link href="/contact">Contact</Link>

            <Link href="/editorial-policy">Editorial policy</Link>
            <Link href="/privacy">

              Privacy policy

            </Link>

            <Link href="/terms">
              Terms and Conditions
            </Link>

          </div>

        </div>

        {/* FOOTER COPYRIGHT */}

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



