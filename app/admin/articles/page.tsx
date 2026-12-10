/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import {
  Plus,
  Search,
  Files,
  FileText,
  CircleCheck,
  SquarePen,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  RotateCcw,
  Eye,
} from "lucide-react";

import { createClient } from "../../../lib/supabase/server";
import BulkArticleControls, { ArticleCheckbox, SelectAllArticles } from "../../../components/admin/BulkArticleControls";
import DeleteButton from "../../../components/admin/DeleteButton";
import { getCategories } from "../../../lib/categories";

const PAGE_SIZE = 10;

type Props = {
  searchParams: Promise<{
    search?: string;
    category?: string;
    status?: string;
    page?: string;
  }>;
};

// ADMIN AUTHENTICATION

async function requireAdmin() {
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

  return supabase;
}

export default async function ArticlesPage({
  searchParams,
}: Props) {
  const params = await searchParams;

  const supabase = await requireAdmin();

  // FETCH DYNAMIC CATEGORIES

  const categories = await getCategories(supabase, false);

  // SEARCH PARAMETERS

  const search =
    typeof params.search === "string"
      ? params.search.trim().slice(0, 150)
      : "";

  const category = categories.some(
    (item) => item.name === params.category
  )
    ? params.category!
    : "";

  const status =
    params.status === "published" ||
    params.status === "draft" || params.status === "scheduled"
      ? params.status
      : "";

  const parsedPage = Number(params.page || 1);

  const requestedPage =
    Number.isSafeInteger(parsedPage) && parsedPage > 0
      ? parsedPage
      : 1;

  // FILTER ARTICLES

  function getFilteredQuery() {
    let query = supabase
      .from("articles")
      .select(
        "id, title, slug, category, status, author, cover_image, featured, views, created_at, updated_at, scheduled_at",
        { count: "exact" }
      );

    if (search) {
      query = query.ilike("title", `%${search}%`);
    }

    if (category) {
      query = query.eq("category", category);
    }

    if (status === "scheduled") {
      query = query.eq("status", "draft").not("scheduled_at", "is", null);
    } else if (status === "draft") {
      query = query.eq("status", "draft").is("scheduled_at", null);
    } else if (status) {
      query = query.eq("status", status);
    }

    return query;
  }

  // GENERATE PAGINATION LINKS

  function pageLink(page: number) {
    const query = new URLSearchParams();

    if (search) query.set("search", search);
    if (category) query.set("category", category);
    if (status) query.set("status", status);

    query.set("page", String(page));

    return `/admin/articles?${query.toString()}`;
  }

  // FETCH ARTICLE STATISTICS

  const [
    totalResult,
    publishedResult,
    draftsResult,
    countResult,
  ] = await Promise.all([
    supabase
      .from("articles")
      .select("id", {
        count: "exact",
        head: true,
      }),

    supabase
      .from("articles")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("status", "published"),

    supabase
      .from("articles")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("status", "draft"),

    getFilteredQuery().range(0, 0),
  ]);

  const totalArticles = totalResult.count || 0;
  const publishedArticles = publishedResult.count || 0;
  const draftArticles = draftsResult.count || 0;

  const filteredCount = countResult.count || 0;

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCount / PAGE_SIZE)
  );

  const currentPage = Math.min(
    requestedPage,
    totalPages
  );

  const from = (currentPage - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  // FETCH PAGINATED ARTICLES

  const { data: articles, error } =
    await getFilteredQuery()
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(from, to);

  const databaseError =
    error ||
    countResult.error ||
    totalResult.error ||
    publishedResult.error ||
    draftsResult.error;

  // PUBLISH OR UNPUBLISH ARTICLE

  async function changeStatus(formData: FormData) {
    "use server";

    const supabase = await requireAdmin();

    const id = String(formData.get("id") || "");
    const status = String(formData.get("status") || "");

    if (
      !id ||
      !["draft", "published"].includes(status)
    ) {
      throw new Error("Invalid article information.");
    }

    const { data: existing, error: existingError } =
      await supabase
        .from("articles")
        .select("slug, published_at")
        .eq("id", id)
        .single();

    if (existingError || !existing) {
      throw new Error("Unable to retrieve article.");
    }

    const { error } = await supabase
      .from("articles")
      .update({
        status,
        updated_at: new Date().toISOString(),

        published_at:
          status === "published"
            ? existing.published_at ||
              new Date().toISOString()
            : null,
      })
      .eq("id", id);

    if (error) {
      throw new Error(error.message);
    }

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/articles");
    revalidatePath("/admin/drafts");
    revalidatePath(`/articles/${existing.slug}`);
  }

  // DELETE ARTICLE

  async function deleteArticle(formData: FormData) {
    "use server";

    const supabase = await requireAdmin();

    const id = String(formData.get("id") || "");

    if (!id) {
      throw new Error("Invalid article ID.");
    }

    const { data: existing, error: existingError } =
      await supabase
        .from("articles")
        .select("slug")
        .eq("id", id)
        .single();

    if (existingError || !existing) {
      throw new Error("Unable to retrieve article.");
    }

    const { error } = await supabase
      .from("articles")
      .delete()
      .eq("id", id);

    if (error) {
      throw new Error(error.message);
    }

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/articles");
    revalidatePath("/admin/drafts");
    revalidatePath(`/articles/${existing.slug}`);
  }

  // STATISTICS CARDS

  const stats = [
    {
      label: "Total articles",
      value: totalResult.error ? "-" : totalArticles,
      icon: Files,
      color: "text-[#d5ad65]",
      background: "bg-[#d5ad65]/10",
    },
    {
      label: "Published",
      value: publishedResult.error
        ? "-"
        : publishedArticles,
      icon: CircleCheck,
      color: "text-green-400",
      background: "bg-green-500/10",
    },
    {
      label: "Draft articles",
      value: draftsResult.error ? "-" : draftArticles,
      icon: FileText,
      color: "text-yellow-400",
      background: "bg-yellow-500/10",
    },
  ];

  const inputStyle =
    "w-full bg-[#0b1322] border border-slate-700 rounded-lg px-[14px] py-[11px] text-[13px] text-white outline-none focus:border-[#d5ad65]";

  // PAGINATION NUMBERS

  const pageNumbers = Array.from(
    { length: Math.min(5, totalPages) },
    (_, index) => {
      const start = Math.max(
        1,
        Math.min(currentPage - 2, totalPages - 4)
      );

      return start + index;
    }
  );

  return (
    <main className="min-h-screen text-white">

      <div className="max-w-[1450px] mx-auto px-[16px] md:px-[30px] py-[28px]">

        {/* PAGE HEADER */}

        <header className="flex flex-wrap items-center justify-between gap-[20px] mb-[28px]">

          <div>

            <p className="text-[10px] uppercase tracking-[2px] text-[#d5ad65] font-semibold mb-[10px]">
              Editorial workspace
            </p>

            <h1 className="text-[28px] md:text-[34px] font-bold tracking-tight">
              All articles
            </h1>

            <p className="text-[13px] text-slate-400 mt-[8px]">
              Manage and organise your publication.
            </p>

          </div>

          <Link
            href="/admin/articles/new"
            className="inline-flex items-center gap-[8px] bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] rounded-lg px-[18px] py-[12px] text-[13px] font-bold transition"
          >
            <Plus size={18} />
            New article
          </Link>

        </header>

        {/* STATISTICS */}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-[18px] mb-[26px]">

          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="bg-[#101a2c] border border-slate-800 rounded-xl p-[20px]"
              >

                <div className="flex items-center justify-between">

                  <p className="text-[13px] text-slate-400">
                    {item.label}
                  </p>

                  <div
                    className={`w-[40px] h-[40px] rounded-lg flex items-center justify-center ${item.background}`}
                  >

                    <Icon
                      size={20}
                      className={item.color}
                    />

                  </div>

                </div>

                <h2
                  className={`text-[32px] font-bold mt-[14px] ${item.color}`}
                >
                  {item.value}
                </h2>

              </div>
            );
          })}

        </div>

        {/* DATABASE ERROR */}

        {databaseError && (

          <div
            role="alert"
            className="flex items-center gap-[10px] bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-[16px] text-sm mb-[24px]"
          >

            <AlertCircle size={18} />

            Unable to retrieve some article information.

          </div>

        )}

        {/* ARTICLE MANAGEMENT PANEL */}

        <section className="bg-[#101a2c] border border-slate-800 rounded-xl overflow-hidden">

          {/* SEARCH AND FILTERS */}

          <form
            action="/admin/articles"
            method="GET"
            className="p-[18px] border-b border-slate-800"
          >

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_auto_auto] gap-[12px]">

              {/* SEARCH INPUT */}

              <div className="relative">

                <Search
                  size={17}
                  className="absolute left-[14px] top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type="search"
                  name="search"
                  aria-label="Search article titles"
                  defaultValue={search}
                  placeholder="Search articles..."
                  className={`${inputStyle} pl-[42px]`}
                />

              </div>

              {/* DYNAMIC CATEGORY FILTER */}

              <select
                name="category"
                aria-label="Filter by category"
                defaultValue={category}
                className={inputStyle}
              >

                <option value="">
                  All categories
                </option>

                {categories.map((item) => (

                  <option
                    key={item.id}
                    value={item.name}
                  >
                    {item.name}
                    {!item.active ? " (Inactive)" : ""}
                  </option>

                ))}

              </select>

              {/* STATUS FILTER */}

              <select
                name="status"
                aria-label="Filter by publication status"
                defaultValue={status}
                className={inputStyle}
              >

                <option value="">
                  All statuses
                </option>

                <option value="published">
                  Published
                </option>

                <option value="draft">
                  Draft
                </option>
                <option value="scheduled">Scheduled</option>

              </select>

              <button
                type="submit"
                className="flex items-center justify-center gap-[8px] bg-[#d5ad65] text-[#080f1e] rounded-lg px-[18px] py-[11px] font-bold text-[13px]"
              >
                <Search size={16} />
                Search
              </button>

              <Link
                href="/admin/articles"
                className="flex items-center justify-center gap-[8px] border border-slate-700 text-slate-400 rounded-lg px-[16px] py-[11px] text-[13px] hover:text-white"
              >
                <RotateCcw size={15} />
                Reset
              </Link>

            </div>

          </form>

          {/* RESULTS HEADER */}

          <div className="px-[20px] py-[14px] flex flex-wrap items-center justify-between gap-[10px] border-b border-slate-800">

            <p className="text-[12px] text-slate-400">

              {countResult.error
                ? "Article count unavailable"
                : `${filteredCount} ${
                    filteredCount === 1
                      ? "article"
                      : "articles"
                  } found`}

            </p>

            <span className="text-[11px] text-slate-500">
              Newest first
            </span>

          </div>

          {/* EMPTY STATE */}

          {!error && !articles?.length && (

            <div className="text-center py-[70px] px-[20px]">

              <FileText
                size={42}
                className="mx-auto text-slate-600 mb-[20px]"
              />

              <h2 className="text-[20px] font-semibold">
                No articles found
              </h2>

              <p className="text-[13px] text-slate-500 mt-[10px]">
                Try different filters or create a new article.
              </p>

              <Link
                href="/admin/articles/new"
                className="inline-flex items-center gap-[8px] text-[#d5ad65] text-[13px] mt-[20px]"
              >
                <Plus size={16} />
                Create article
              </Link>

            </div>

          )}

          {/* ARTICLE TABLE */}

          {!!articles?.length && (

            <BulkArticleControls
              key={JSON.stringify([search, category, status, currentPage])}
              rows={articles.map(({ id, title, status, category }) => ({ id, title, status, category }))}
              categories={categories.filter(item => item.active).map(item => item.name)}
            >
            <div className="overflow-x-auto">

              <table className="w-full text-left">

                <thead className="bg-[#0b1322]">

                  <tr className="text-[11px] uppercase tracking-wider text-slate-500">

                    <th className="pl-[18px] py-[16px]"><SelectAllArticles /></th>
                    <th className="px-[20px] py-[16px]">
                      Article
                    </th>

                    <th className="px-[16px] py-[16px]">
                      Status
                    </th>

                    <th className="px-[16px] py-[16px]">
                      Views
                    </th>

                    <th className="px-[16px] py-[16px]">
                      Created
                    </th>

                    <th className="px-[16px] py-[16px]">
                      Actions
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {articles.map((article) => {

                    const articleCategory = categories.find(
                      (item) =>
                        item.name === article.category
                    );

                    return (
                      <tr
                        key={article.id}
                        className="border-t border-slate-800 hover:bg-slate-800/20 transition"
                      >

                        <td className="pl-[18px] py-[18px]"><ArticleCheckbox id={article.id} title={article.title} /></td>

                        {/* ARTICLE DETAILS */}

                        <td className="px-[20px] py-[18px] min-w-[250px]">

                          <div className="flex items-center gap-[12px]">

                            {article.cover_image ? (

                              <img
                                src={article.cover_image}
                                alt={article.title}
                                className="w-[58px] h-[52px] object-cover rounded-lg shrink-0"
                              />

                            ) : (

                              <div className="w-[58px] h-[52px] bg-[#192438] rounded-lg flex items-center justify-center shrink-0">

                                <FileText
                                  size={20}
                                  className="text-[#d5ad65]"
                                />

                              </div>

                            )}

                            <div className="min-w-0">

                              <Link
                                href={`/admin/articles/edit?id=${article.id}`}
                                className="text-[13px] font-semibold hover:text-[#d5ad65]"
                              >
                                {article.title}
                              </Link>

                              <p className="text-[11px] text-slate-500 mt-[5px]">

                                {article.category}

                                {articleCategory &&
                                  !articleCategory.active && (

                                    <span className="text-yellow-400 ml-[6px]">
                                      (Inactive)
                                    </span>

                                  )}

                                {!articleCategory && (

                                  <span className="text-yellow-400 ml-[6px]">
                                    (Unregistered)
                                  </span>

                                )}

                              </p>

                              {article.featured && (

                                <span className="inline-block text-[9px] text-[#d5ad65] bg-[#d5ad65]/10 rounded px-[7px] py-[3px] mt-[6px]">
                                  FEATURED
                                </span>

                              )}

                            </div>

                          </div>

                        </td>

                        {/* PUBLICATION STATUS */}

                        <td className="px-[16px] py-[18px]">

                          <span
                            className={`inline-flex items-center gap-[6px] px-[10px] py-[5px] rounded-full text-[10px] font-medium ${
                              article.status === "published"
                                ? "bg-green-500/10 text-green-400"
                                : "bg-yellow-500/10 text-yellow-400"
                            }`}
                          >

                            <span
                              className={`w-[6px] h-[6px] rounded-full ${
                                article.status === "published"
                                  ? "bg-green-400"
                                  : "bg-yellow-400"
                              }`}
                            />

                            {article.status === "published"
                              ? "Published"
                              : article.scheduled_at ? "Scheduled" : "Draft"}

                          </span>

                        </td>

                        {/* VIEWS */}

                        <td className="px-[16px] py-[18px]">

                          <div className="flex items-center gap-[7px] text-[12px] text-slate-400">

                            <Eye size={14} />

                            {article.views || 0}

                          </div>

                        </td>

                        {/* CREATED DATE */}

                        <td className="px-[16px] py-[18px] text-[12px] text-slate-500 whitespace-nowrap">

                          {new Date(
                            article.created_at
                          ).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}

                        </td>

                        {/* ARTICLE ACTIONS */}

                        <td className="px-[16px] py-[18px] min-w-[245px]">

                          <div className="flex flex-wrap items-center gap-[8px]">

                            {/* EDIT */}

                            <Link
                              href={`/admin/articles/edit?id=${article.id}`}
                              className="inline-flex items-center gap-[6px] border border-blue-500/30 rounded-lg px-[10px] py-[8px] text-[11px] text-blue-400 hover:bg-blue-500/10"
                            >
                              <SquarePen size={13} />
                              Edit
                            </Link>

                            {/* PUBLISH OR UNPUBLISH */}

                            <form action={changeStatus}>

                              <input
                                type="hidden"
                                name="id"
                                value={article.id}
                              />

                              <input
                                type="hidden"
                                name="status"
                                value={
                                  article.status === "published"
                                    ? "draft"
                                    : "published"
                                }
                              />

                              <button
                                type="submit"
                                className="border border-[#d5ad65]/30 text-[#d5ad65] rounded-lg px-[10px] py-[8px] text-[11px] hover:bg-[#d5ad65]/10"
                              >
                                {article.status === "published"
                                  ? "Unpublish"
                                  : "Publish"}
                              </button>

                            </form>

                            {/* VIEW ARTICLE */}

                            {article.status === "published" && (

                              <Link
                                href={`/articles/${article.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="View published article"
                                aria-label="View published article"
                                className="border border-slate-700 text-slate-400 hover:text-white rounded-lg p-[9px]"
                              >
                                <ExternalLink size={14} />
                              </Link>

                            )}

                            {/* DELETE ARTICLE */}

                            <form action={deleteArticle}>

                              <input
                                type="hidden"
                                name="id"
                                value={article.id}
                              />

                              <DeleteButton />

                            </form>

                          </div>

                        </td>

                      </tr>
                    );
                  })}

                </tbody>

              </table>

            </div>
            </BulkArticleControls>

          )}

          {/* PAGINATION */}

          {!error &&
            !countResult.error &&
            filteredCount > 0 && (

              <div className="flex flex-wrap items-center justify-between gap-[16px] border-t border-slate-800 p-[18px]">

                <p className="text-[12px] text-slate-500">

                  Showing {from + 1}-
                  {Math.min(to + 1, filteredCount)} of{" "}
                  {filteredCount} articles

                </p>

                <div className="flex items-center gap-[6px]">

                  {/* PREVIOUS PAGE */}

                  {currentPage > 1 ? (

                    <Link
                      href={pageLink(currentPage - 1)}
                      aria-label="Previous page"
                      className="border border-slate-700 rounded-lg p-[9px] text-slate-400 hover:text-[#d5ad65]"
                    >
                      <ChevronLeft size={17} />
                    </Link>

                  ) : (

                    <span className="border border-slate-800 rounded-lg p-[9px] text-slate-600 opacity-50">
                      <ChevronLeft size={17} />
                    </span>

                  )}

                  {/* PAGE NUMBERS */}

                  {pageNumbers.map((page) => (

                    <Link
                      key={page}
                      href={pageLink(page)}
                      aria-current={
                        page === currentPage
                          ? "page"
                          : undefined
                      }
                      className={`w-[36px] h-[36px] flex items-center justify-center rounded-lg text-[12px] font-medium ${
                        page === currentPage
                          ? "bg-[#d5ad65] text-[#080f1e]"
                          : "border border-slate-700 text-slate-400 hover:text-[#d5ad65]"
                      }`}
                    >
                      {page}
                    </Link>

                  ))}

                  {/* NEXT PAGE */}

                  {currentPage < totalPages ? (

                    <Link
                      href={pageLink(currentPage + 1)}
                      aria-label="Next page"
                      className="border border-slate-700 rounded-lg p-[9px] text-slate-400 hover:text-[#d5ad65]"
                    >
                      <ChevronRight size={17} />
                    </Link>

                  ) : (

                    <span className="border border-slate-800 rounded-lg p-[9px] text-slate-600 opacity-50">
                      <ChevronRight size={17} />
                    </span>

                  )}

                </div>

              </div>

            )}

        </section>

        {/* FOOTER */}

        <footer className="flex flex-wrap justify-between gap-[12px] py-[30px] text-[11px] text-slate-500">

          <span>
            Kloptic Editorial Workspace
          </span>

          <span>
            Know more. See further.
          </span>

        </footer>

      </div>

    </main>
  );
}