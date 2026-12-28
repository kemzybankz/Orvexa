import { tools } from "../../../lib/tool-catalog";
import { ToolCard } from "../../../components/tools/ToolCards";
import ArticleResource from "../../../components/public/ArticleResource";
import { publicAsset } from "../../../lib/public-assets";
import Advertisement from "../../../components/public/Advertisement";
import ArticleBreadcrumb from "../../../components/public/ArticleBreadcrumb";
import { categories } from "../../../lib/categories";
import { absoluteUrl, getRobots } from "../../../lib/seo";
import ArticleStructuredData from "../../../components/public/ArticleStructuredData";
import SiteHeader from "../../../components/public/SiteHeader";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { cache } from "react";

import { createPublicClient } from "../../../lib/supabase/public";
import { getPublicSettings } from "../../../lib/public-settings";

import ArticleViewTracker from "../../../components/public/ArticleViewTracker";
import SiteLogo from "../../../components/public/SiteLogo";
import SocialLinks from "../../../components/public/SocialLinks";

import {
  formatArticleContent,
  getArticleReadingTime,
} from "../../../lib/article-content";

type Props = {
  params: Promise<{ slug: string }>;
};

// FETCH PUBLISHED ARTICLE

const getArticle = cache(async (slug: string) => {
  const supabase = createPublicClient();

  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
});

// DYNAMIC ARTICLE SEO

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;

  const [article, settings] = await Promise.all([
    getArticle(slug),
    getPublicSettings(),
  ]);

  const siteName = settings.site_name || "Kloptic";

  if (!article) {
    return {
      title: `Article not found | ${siteName}`,
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = article.meta_title || article.title;

  const description =
    article.meta_description ||
    article.excerpt ||
    settings.meta_description ||
    settings.site_description;

  return {
    title: `${title} | ${siteName}`,

    alternates: {
      canonical: absoluteUrl(
        `/articles/${encodeURIComponent(article.slug)}`
      ),
    },

    robots: getRobots(),

    description,

    openGraph: {
      title,
      description,
      siteName,
      type: "article",
      url: absoluteUrl(`/articles/${encodeURIComponent(article.slug)}`),

      images: article.cover_image
        ? [publicAsset(article.cover_image)]
        : [],

      publishedTime:
        article.published_at || article.created_at,

      modifiedTime:
        article.updated_at || article.created_at,

      authors: [
        article.author ||
          settings.default_author ||
          "Kloptic Editorial",
      ],
    },

    twitter: {
      card: article.cover_image
        ? "summary_large_image"
        : "summary",

      title,
      description,

      images: article.cover_image
        ? [publicAsset(article.cover_image)]
        : [],
    },
  };
}

// ARTICLE PAGE

export default async function ArticlePage({
  params,
}: Props) {
  const { slug } = await params;

  // FETCH ARTICLE AND WEBSITE SETTINGS

  const [article, settings] = await Promise.all([
    getArticle(slug),
    getPublicSettings(),
  ]);

  if (!article) {
    notFound();
  }

  const siteName = settings.site_name || "Kloptic";

  const author =
    article.author ||
    settings.default_author ||
    "Kloptic Editorial";

  // ARTICLE READING TIME

  const readingTime = getArticleReadingTime(
    article.content
  );

  // FORMAT AND SANITIZE ARTICLE CONTENT

  const formattedContent = formatArticleContent(
    article.content
  );

  const supabase = createPublicClient();

  // FETCH RELATED ARTICLES

  const { data: relatedArticles, error: relatedError } =
    await supabase
      .from("articles")
      .select(
        "id, title, slug, cover_image, category"
      )
      .eq("status", "published")
      .eq("category", article.category)
      .neq("id", article.id)
      .order("published_at", {
        ascending: false,
        nullsFirst: false,
      })
      .order("created_at", {
        ascending: false,
      })
      .limit(3);

  if (relatedError) {
    console.error(
      "Unable to retrieve related articles:",
      relatedError.message
    );
  }

  return (
    <main className="kloptic-public kloptic-article-page">

      {/* AUTOMATIC ARTICLE VIEW TRACKING */}

      <ArticleStructuredData
        article={{ ...article, author }}
        siteName={siteName}
      />

      <ArticleViewTracker articleId={article.id} />

      {/* WEBSITE HEADER */}

      <SiteHeader settings={settings} />

      {/* MAIN ARTICLE */}

      <article className="max-w-[900px] mx-auto px-[24px] py-[60px]">

        <ArticleBreadcrumb
          category={article.category}
          title={article.title}
          slug={article.slug}
        />

        <div className="mt-[30px]">

          {/* ARTICLE CATEGORY */}

          {categories.some((item) => item.name === article.category) ? (
            <Link
              href={`/category/${categories.find((item) => item.name === article.category)!.slug}`}
              className="eyebrow hover:underline"
            >
              {article.category.toUpperCase()}
            </Link>
          ) : (
            <span className="eyebrow">
              {article.category.toUpperCase()}
            </span>
          )}

          {/* ARTICLE HEADLINE */}

          <h1
            className="text-[36px] md:text-[54px] leading-[1.2] font-bold my-[24px]"
            style={{
              fontFamily: "'Playfair Display', serif",
            }}
          >

            {article.title}

          </h1>

          {/* ARTICLE DESCRIPTION */}

          {article.excerpt && (

            <p className="text-[18px] text-slate-500 leading-relaxed">

              {article.excerpt}

            </p>

          )}

          {/* ARTICLE METADATA */}

          <div className="flex flex-wrap items-center gap-[18px] text-sm text-slate-500 my-[24px]">

            <span>
              By {author === "Kloptic Editorial" ? <Link href="/about" className="underline">{author}</Link> : author}
            </span>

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

              {readingTime} min read

            </span>

          </div>

        </div>

        {/* COVER IMAGE */}

        {article.cover_image && (

          <img
            src={publicAsset(article.cover_image) || undefined}
            alt={article.title}
            className="w-full h-[260px] md:h-[440px] object-cover rounded-lg mb-[35px]"
          />

        )}

        {/* TOP ADVERTISEMENT */}

        <Advertisement
          placement="article-top"
          className="mb-[40px]"
        />

        {/* FORMATTED ARTICLE CONTENT */}

        <div
          className="kloptic-article-content text-[17px] leading-[1.9] text-slate-700 break-words"
          dangerouslySetInnerHTML={{
            __html: formattedContent,
          }}
        />

        <ArticleResource slug={article.slug} />
        {tools.filter(tool => "article" in tool && tool.article === article.slug).map(tool => (
          <section key={tool.slug} className="my-8" aria-label="Related practical tool">
            <ToolCard tool={tool} />
          </section>
        ))}

        {/* BOTTOM ADVERTISEMENT */}

        <Advertisement
          placement="article-bottom"
          className="my-[45px]"
        />

        {/* AUTHOR INFORMATION */}

        <div className="border-t border-slate-200 pt-[25px]">

          <div className="flex items-center gap-[16px]">

            {/* AUTHOR AVATAR */}

            <div className="w-[60px] h-[60px] shrink-0 rounded-full bg-[#142943] text-white flex items-center justify-center text-xl font-bold">

              {author.charAt(0).toUpperCase()}

            </div>

            <div>

              <p className="text-xs text-slate-500">
                WRITTEN BY
              </p>

              <h3 className="text-xl font-bold mt-[6px]">

                {author}

              </h3>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <Link href="/about" className="text-sm underline">About the publisher</Link>
                <Link href="/editorial-policy" className="text-sm underline">Our editorial standards</Link>
                <Link href="/contact" className="text-sm underline">Suggest a correction</Link>
              </div>

            </div>

          </div>

        </div>

      </article>

      {/* RELATED ARTICLES */}

      {!!relatedArticles?.length && (

        <section className="section">

          <div className="section-heading">

            <div>

              <span className="eyebrow">
                KEEP EXPLORING
              </span>

              <h2>
                Related stories<span>.</span>
              </h2>

              <p>
                Discover more articles you may enjoy.
              </p>

            </div>

          </div>

          <div className="featured-grid">

            {relatedArticles.map((item) => (

              <article
                key={item.id}
                className="featured-card"
              >

                {/* RELATED ARTICLE IMAGE */}

                <Link
                  href={`/articles/${item.slug}`}
                  className="card-image"
                >

                  {item.cover_image ? (

                    <img
                      src={publicAsset(item.cover_image) || undefined}
                      alt={item.title}
                      loading="lazy"
                    />

                  ) : (

                    <div className="h-full bg-[#142943] text-white flex items-center justify-center">

                      {siteName.toUpperCase()}.

                    </div>

                  )}

                </Link>

                {/* RELATED ARTICLE DETAILS */}

                <div className="card-content">

                  <span className="article-category">

                    {item.category}

                  </span>

                  <h3>

                    <Link
                      href={`/articles/${item.slug}`}
                    >

                      {item.title}

                    </Link>

                  </h3>

                  <Link
                    href={`/articles/${item.slug}`}
                    className="text-link"
                  >

                    Read article →

                  </Link>

                </div>

              </article>

            ))}

          </div>

        </section>

      )}

      {/* DYNAMIC WEBSITE FOOTER */}

      <footer className="site-footer">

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

            {/* SOCIAL MEDIA LINKS */}

            <SocialLinks settings={settings} />

          </div>

          {/* EXPLORE LINKS */}

          <div className="footer-links">

            <strong>
              Explore
            </strong>

            <Link href="/">
              Home
            </Link>

            <Link href="/#featured">
              Featured stories
            </Link>

            <Link href="/#latest">
              Latest articles
            </Link>

          </div>

          {/* INFORMATION LINKS */}

          <div className="footer-links">

            <strong>
              Information
            </strong>

            <Link href="/about">
              About us
            </Link>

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

        {/* COPYRIGHT */}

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



