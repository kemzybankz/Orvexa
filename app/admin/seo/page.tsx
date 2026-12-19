import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

import {
  Activity,
  FileText,
  ShieldCheck,
  AlertCircle,
  Search,
  ExternalLink,
  Pencil,
} from "lucide-react";

import { createClient } from "../../../lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "SEO Centre | Kloptic",
  robots: {
    index: false,
    follow: false,
  },
};

type Article = {
  id: string;
  title: string;
  slug: string;
  status: string;
  category: string | null;
  excerpt: string | null;
  author: string | null;
  cover_image: string | null;
  meta_title: string | null;
  meta_description: string | null;
};

type Props = {
  searchParams: Promise<{
    status?: string;
    filter?: string;
  }>;
};

function hasText(value: string | null | undefined) {
  return Boolean(value?.trim());
}

function auditArticle(article: Article) {
  const checks = [
    {
      label: "Meta title",
      passed: hasText(article.meta_title),
    },
    {
      label: "Meta description",
      passed: hasText(article.meta_description),
    },
    {
      label: "Article excerpt",
      passed: hasText(article.excerpt),
    },
    {
      label: "Cover image",
      passed: hasText(article.cover_image),
    },
    {
      label: "Article author",
      passed: hasText(article.author),
    },
    {
      label: "Category",
      passed: hasText(article.category),
    },
  ];

  const issues = checks
    .filter((check) => !check.passed)
    .map((check) => `Missing ${check.label.toLowerCase()}`);

  const recommendations: string[] = [];

  const titleLength = article.meta_title?.trim().length || 0;

  const descriptionLength =
    article.meta_description?.trim().length || 0;

  if (titleLength && (titleLength < 30 || titleLength > 60)) {
    recommendations.push("Review meta title length");
  }

  if (
    descriptionLength &&
    (descriptionLength < 70 || descriptionLength > 160)
  ) {
    recommendations.push("Review meta description length");
  }

  const score = Math.round(
    (checks.filter((check) => check.passed).length /
      checks.length) * 100
  );

  return {
    ...article,
    score,
    issues,
    recommendations,
  };
}

function scoreColor(score: number) {
  if (score === 100) return "text-emerald-400";
  if (score >= 67) return "text-[#d5ad65]";
  return "text-red-400";
}

export default async function SEOPage({
  searchParams,
}: Props) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (
    !user ||
    user.id !== process.env.NEXT_PUBLIC_ADMIN_UID
  ) {
    redirect("/admin/login");
  }

  const query = await searchParams;

  const articles: Article[] = [];
  const batchSize = 500;
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from("articles")
      .select(
        "id, title, slug, status, category, excerpt, author, cover_image, meta_title, meta_description"
      )
      .order("id", { ascending: true })
      .range(from, from + batchSize - 1);

    if (error) {
      console.error("SEO audit failed:", error.message);

      return (
        <main className="p-8 text-white">
          <h1 className="text-2xl font-bold">
            SEO Management Centre
          </h1>

          <p className="mt-4 text-red-400">
            Unable to retrieve article SEO data.
            Please try again.
          </p>

          <Link
            href="/admin/seo"
            className="inline-block mt-4 text-[#d5ad65]"
          >
            Retry audit
          </Link>
        </main>
      );
    }

    if (!data?.length) break;

    articles.push(...data);

    if (data.length < batchSize) break;

    from += batchSize;
  }

  const audited = articles.map(auditArticle);

  const total = audited.length;

  const optimised = audited.filter(
    (article) => article.score === 100
  ).length;

  const needsAttention = total - optimised;

  const health = total
    ? Math.round(
        audited.reduce(
          (sum, article) => sum + article.score,
          0
        ) / total
      )
    : 0;

  const published = articles.filter(
    (article) => article.status === "published"
  ).length;

  const drafts = articles.filter(
    (article) => article.status === "draft"
  ).length;

  const scheduled = articles.filter(
    (article) => article.status === "scheduled"
  ).length;

  const stats = [
    {
      label: "SEO health",
      value: total ? `${health}%` : "N/A",
      icon: Activity,
    },
    {
      label: "Total articles",
      value: total,
      icon: FileText,
    },
    {
      label: "Fully optimised",
      value: optimised,
      icon: ShieldCheck,
    },
    {
      label: "Needs attention",
      value: needsAttention,
      icon: AlertCircle,
    },
  ];

  const metrics = [
    {
      label: "Meta titles",
      count: articles.filter(
        (a) => hasText(a.meta_title)
      ).length,
    },
    {
      label: "Meta descriptions",
      count: articles.filter(
        (a) => hasText(a.meta_description)
      ).length,
    },
    {
      label: "Cover images",
      count: articles.filter(
        (a) => hasText(a.cover_image)
      ).length,
    },
    {
      label: "Article excerpts",
      count: articles.filter(
        (a) => hasText(a.excerpt)
      ).length,
    },
    {
      label: "Article authors",
      count: articles.filter(
        (a) => hasText(a.author)
      ).length,
    },
    {
      label: "Categories",
      count: articles.filter(
        (a) => hasText(a.category)
      ).length,
    },
  ];

  const selectedStatus = [
    "published",
    "draft",
    "scheduled",
  ].includes(query.status || "")
    ? query.status
    : "all";

  const selectedFilter =
    query.filter === "issues"
      ? "issues"
      : "all";

  const filtered = audited
    .filter((article) => {
      const statusMatches =
        selectedStatus === "all" ||
        article.status === selectedStatus;

      const filterMatches =
        selectedFilter === "all" ||
        article.issues.length > 0 ||
        article.recommendations.length > 0;

      return statusMatches && filterMatches;
    })
    .sort((a, b) => a.score - b.score);

  return (
    <main className="min-h-screen text-white">

      <div className="max-w-[1450px] mx-auto px-4 md:px-8 py-8">

        <header className="mb-8">

          <p className="text-[10px] uppercase tracking-[2px] text-[#d5ad65] font-semibold mb-3">
            Editorial intelligence
          </p>

          <h1 className="text-3xl md:text-4xl font-bold">
            SEO Management Centre
          </h1>

          <p className="text-sm text-slate-400 mt-3">
            Monitor and improve your publication&apos;s
            search readiness.
          </p>

        </header>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">

          {stats.map((item) => (
            <div
              key={item.label}
              className="bg-[#101a2c] border border-slate-800 rounded-xl p-5"
            >

              <div className="flex items-center justify-between gap-2">

                <span className="text-xs text-slate-400">
                  {item.label}
                </span>

                <item.icon
                  size={19}
                  className="text-[#d5ad65]"
                />

              </div>

              <strong className="block text-3xl font-bold text-[#d5ad65] mt-5">
                {item.value}
              </strong>

            </div>
          ))}

        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">

          <section className="bg-[#101a2c] border border-slate-800 rounded-xl p-6">

            <h2 className="font-bold text-lg mb-6">
              Content optimisation
            </h2>

            <div className="space-y-5">

              {metrics.map((item) => {
                const percent = total
                  ? Math.round(
                      (item.count / total) * 100
                    )
                  : 0;

                return (
                  <div key={item.label}>

                    <div className="flex justify-between text-sm mb-2">

                      <span className="text-slate-300">
                        {item.label}
                      </span>

                      <span className="text-[#d5ad65]">
                        {item.count}/{total}
                      </span>

                    </div>

                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">

                      <div
                        className="h-full rounded-full bg-[#d5ad65]"
                        style={{
                          width: `${percent}%`,
                        }}
                      />

                    </div>

                  </div>
                );
              })}

            </div>

          </section>

          <section className="bg-[#101a2c] border border-slate-800 rounded-xl p-6">

            <h2 className="font-bold text-lg mb-6">
              Publication overview
            </h2>

            <div className="space-y-4">

              {[
                { label: "Published", value: published },
                { label: "Drafts", value: drafts },
                { label: "Scheduled", value: scheduled },
              ].map((item) => (

                <div
                  key={item.label}
                  className="flex items-center justify-between border-b border-slate-800 pb-4"
                >

                  <span className="text-sm text-slate-400">
                    {item.label}
                  </span>

                  <strong className="text-xl">
                    {item.value}
                  </strong>

                </div>

              ))}

            </div>

            <a
              href="https://search.google.com/search-console"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 mt-6 px-4 py-3 rounded-lg border border-[#d5ad65]/30 text-[#d5ad65] text-sm"
            >
              <Search size={17} />
              Google Search Console
              <ExternalLink size={14} />
            </a>

          </section>

        </div>

        <section className="bg-[#101a2c] border border-slate-800 rounded-xl p-6 mb-8">

          <h2 className="font-bold text-lg">
            Technical SEO tools
          </h2>

          <p className="text-xs text-slate-400 mt-2 mb-5">
            Open each resource to verify its current output.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

            {[
              { label: "XML Sitemap", href: "/sitemap.xml" },
              { label: "RSS Feed", href: "/rss.xml" },
              { label: "Robots.txt", href: "/robots.txt" },
            ].map((item) => (

              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-4 rounded-lg border border-slate-700 text-sm hover:border-[#d5ad65]"
              >
                {item.label}
                <ExternalLink
                  size={15}
                  className="text-[#d5ad65]"
                />
              </a>

            ))}

          </div>

        </section>

        <section className="bg-[#101a2c] border border-slate-800 rounded-xl overflow-hidden">

          <div className="p-6 border-b border-slate-800">

            <h2 className="font-bold text-lg">
              Article SEO audit
            </h2>

            <p className="text-sm text-slate-400 mt-2">
              Review missing metadata and editorial recommendations.
            </p>

            <div className="flex flex-wrap gap-2 mt-5">

              {[
                "all",
                "published",
                "draft",
                "scheduled",
              ].map((status) => (

                <Link
                  key={status}
                  href={`/admin/seo?status=${status}&filter=${selectedFilter}`}
                  className={`px-4 py-2 rounded-lg text-xs capitalize border ${
                    selectedStatus === status
                      ? "bg-[#d5ad65] text-[#080f1e] border-[#d5ad65]"
                      : "border-slate-700 text-slate-400"
                  }`}
                >
                  {status === "all"
                    ? "All articles"
                    : status}
                </Link>

              ))}

              <Link
                href={`/admin/seo?status=${selectedStatus}&filter=${
                  selectedFilter === "issues"
                    ? "all"
                    : "issues"
                }`}
                className={`px-4 py-2 rounded-lg text-xs border ${
                  selectedFilter === "issues"
                    ? "border-[#d5ad65] text-[#d5ad65]"
                    : "border-slate-700 text-slate-400"
                }`}
              >
                Needs review
              </Link>

            </div>

            <p className="text-xs text-slate-500 mt-4">
              Showing {filtered.length} articles
            </p>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full min-w-[800px] text-left">

              <thead className="bg-[#080f1e] text-xs text-slate-400">

                <tr>
                  <th className="p-5">Article</th>
                  <th className="p-5">Status</th>
                  <th className="p-5">SEO score</th>
                  <th className="p-5">Recommendations</th>
                  <th className="p-5">Action</th>
                </tr>

              </thead>

              <tbody>

                {filtered.map((article) => (

                  <tr
                    key={article.id}
                    className="border-t border-slate-800"
                  >

                    <td className="p-5 max-w-[300px]">

                      <p className="font-medium text-sm">
                        {article.title}
                      </p>

                      <p className="text-xs text-slate-500 mt-2">
                        {article.category || "Uncategorised"}
                      </p>

                    </td>

                    <td className="p-5 text-xs capitalize text-slate-400">
                      {article.status}
                    </td>

                    <td className="p-5">

                      <strong className={scoreColor(article.score)}>
                        {article.score}%
                      </strong>

                    </td>

                    <td className="p-5">

                      {article.issues.length === 0 &&
                      article.recommendations.length === 0 ? (

                        <span className="text-xs text-emerald-400">
                          All checks passed
                        </span>

                      ) : (

                        <div className="space-y-2">

                          {article.issues.map((issue) => (
                            <p
                              key={issue}
                              className="text-xs text-amber-400"
                            >
                              {issue}
                            </p>
                          ))}

                          {article.recommendations.map((item) => (
                            <p
                              key={item}
                              className="text-xs text-slate-400"
                            >
                              {item}
                            </p>
                          ))}

                        </div>

                      )}

                    </td>

                    <td className="p-5">

                      <Link
                        href={`/admin/articles/edit?id=${encodeURIComponent(article.id)}`}
                        className="inline-flex items-center gap-2 text-xs text-[#d5ad65]"
                      >
                        <Pencil size={14} />
                        Edit
                      </Link>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

            {filtered.length === 0 && (

              <p className="text-center text-slate-400 p-12">
                No matching articles.
              </p>

            )}

          </div>

        </section>

        <p className="text-xs text-slate-500 leading-relaxed mt-6">
          SEO scores measure completeness of six editorial
          fields. Length recommendations are guidelines,
          not Google ranking requirements. Search rankings,
          indexing and traffic must be verified separately.
        </p>

      </div>

    </main>
  );
}
