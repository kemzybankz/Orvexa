/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { redirect } from "next/navigation";

import {
  FileText,
  Plus,
  SquarePen,
  Clock3,
  ArrowUpRight,
  AlertCircle,
  FolderOpen,
} from "lucide-react";

import { createClient } from "../../../lib/supabase/server";

export default async function DraftsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const params = await searchParams;
  const parsed = Number(params.page || 1);
  const page = Number.isSafeInteger(parsed) && parsed > 0 && parsed <= 100000 ? parsed : 1;
  const pageSize = 24;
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

  const { data: drafts, error, count } = await supabase
    .from("articles")
    .select("*", { count: "exact" })
    .eq("status", "draft")
    .order("updated_at", { ascending: false })
    .order("id", { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);
  const totalPages = Math.max(1, Math.ceil((count || 0) / pageSize));
  if (!error && page > totalPages) redirect(`/admin/drafts?page=${totalPages}`);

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
              Draft articles
            </h1>

            <p className="text-[13px] text-slate-400 mt-[8px]">
              Continue working on your unfinished stories.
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

        {/* DRAFT SUMMARY */}

        <section className="bg-[#101a2c] border border-slate-800 rounded-xl p-[24px] mb-[28px]">

          <div className="flex flex-wrap items-center justify-between gap-[20px]">

            <div className="flex items-center gap-[18px]">

              <div className="w-[56px] h-[56px] bg-yellow-500/10 text-yellow-400 rounded-xl flex items-center justify-center">

                <FileText size={27} />

              </div>

              <div>

                <p className="text-[12px] text-slate-400">
                  Unpublished articles
                </p>

                <h2 className="text-[32px] font-bold mt-[5px]">
                  {error ? "—" : count || 0}
                </h2>

              </div>

            </div>

            <Link
              href="/admin/articles?status=draft"
              className="inline-flex items-center gap-[8px] text-[13px] text-[#d5ad65]"
            >
              Manage all drafts
              <ArrowUpRight size={16} />
            </Link>

          </div>

        </section>

        {/* ERROR MESSAGE */}

        {error && (

          <div
            role="alert"
            className="flex items-center gap-[12px] bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-[16px] mb-[24px] text-[13px]"
          >

            <AlertCircle size={19} />

            Unable to retrieve your draft articles.

          </div>

        )}

        {/* EMPTY STATE */}

        {!error && !drafts?.length && (

          <section className="bg-[#101a2c] border border-slate-800 rounded-xl text-center py-[80px] px-[24px]">

            <div className="w-[80px] h-[80px] bg-[#192438] rounded-full mx-auto flex items-center justify-center mb-[24px]">

              <FolderOpen
                size={35}
                className="text-[#d5ad65]"
              />

            </div>

            <h2 className="text-[22px] font-bold">
              No draft articles yet
            </h2>

            <p className="text-[13px] text-slate-500 mt-[12px] max-w-[350px] mx-auto leading-relaxed">
              Articles saved as drafts will appear here.
              Start writing your next story whenever you are ready.
            </p>

            <Link
              href="/admin/articles/new"
              className="inline-flex items-center gap-[8px] bg-[#d5ad65] text-[#080f1e] rounded-lg px-[20px] py-[12px] font-bold text-[13px] mt-[25px]"
            >
              <Plus size={17} />
              Write an article
            </Link>

          </section>

        )}

        {/* DRAFT CARDS */}

        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-[22px]">

          {drafts?.map((article) => (

            <article
              key={article.id}
              className="group bg-[#101a2c] border border-slate-800 hover:border-[#d5ad65]/40 rounded-xl overflow-hidden flex flex-col transition"
            >

              {/* COVER IMAGE */}

              <Link
                href={`/admin/articles/edit?id=${article.id}`}
                className="relative block h-[190px] overflow-hidden bg-[#192438]"
              >

                {article.cover_image ? (

                  <img
                    src={article.cover_image}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                ) : (

                  <div className="w-full h-full flex flex-col items-center justify-center gap-[12px]">

                    <FileText
                      size={38}
                      className="text-[#d5ad65]"
                    />

                    <span className="text-[11px] text-slate-500 tracking-widest">
                      KLOPTIC EDITORIAL
                    </span>

                  </div>

                )}

                <span className="absolute top-[14px] left-[14px] bg-[#080f1e]/90 text-yellow-400 rounded-full px-[12px] py-[6px] text-[10px] font-semibold tracking-wider">

                  DRAFT

                </span>

              </Link>

              {/* ARTICLE INFORMATION */}

              <div className="p-[22px] flex flex-col flex-1">

                <span className="text-[10px] font-semibold tracking-wider uppercase text-[#d5ad65]">

                  {article.category}

                </span>

                <h2 className="text-[18px] font-bold leading-snug mt-[12px]">

                  <Link
                    href={`/admin/articles/edit?id=${article.id}`}
                    className="hover:text-[#d5ad65]"
                  >
                    {article.title}
                  </Link>

                </h2>

                <p className="text-[13px] text-slate-400 leading-relaxed mt-[12px] line-clamp-3">

                  {article.excerpt ||
                    "No article description has been added yet."}

                </p>

                <div className="flex items-center gap-[7px] text-[11px] text-slate-500 mt-[20px]">

                  <Clock3 size={14} />

                  Updated{" "}

                  {new Date(
                    article.updated_at || article.created_at
                  ).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}

                </div>

                <div className="flex-1" />

                {/* ARTICLE ACTION */}

                <div className="border-t border-slate-800 mt-[22px] pt-[18px]">

                  <Link
                    href={`/admin/articles/edit?id=${article.id}`}
                    className="flex items-center justify-center gap-[8px] w-full bg-[#d5ad65]/10 hover:bg-[#d5ad65] text-[#d5ad65] hover:text-[#080f1e] rounded-lg py-[12px] text-[13px] font-semibold transition"
                  >

                    <SquarePen size={16} />

                    Continue writing

                    <ArrowUpRight size={14} />

                  </Link>

                </div>

              </div>

            </article>

          ))}

        </div>

        {!error && totalPages > 1 && (
          <nav className="flex items-center justify-center gap-6 py-8" aria-label="Draft pagination">
            {page > 1 && <Link href={`/admin/drafts?page=${page - 1}`}>Previous</Link>}
            <span>Page {page} of {totalPages}</span>
            {page < totalPages && <Link href={`/admin/drafts?page=${page + 1}`}>Next</Link>}
          </nav>
        )}
        {/* FOOTER */}

        <footer className="flex flex-wrap justify-between gap-[12px] py-[30px] text-[11px] text-slate-500">

          <span>Kloptic Editorial Workspace</span>

          <span>Know more. See further.</span>

        </footer>

      </div>

    </main>
  );
}