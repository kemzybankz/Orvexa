/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { redirect } from "next/navigation";

import {
  Files,
  FileText,
  CircleCheck,
  Eye,
  Plus,
  ArrowUpRight,
  SquarePen,
  Globe,
  Layers3,
  Clock3,
  AlertCircle,
} from "lucide-react";

import { createClient } from "../../lib/supabase/server";

export default async function AdminDashboard() {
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

  const [
    totalResult,
    publishedResult,
    draftsResult,
    recentResult,
  ] = await Promise.all([
    supabase
      .from("articles")
      .select("id", { count: "exact", head: true }),

    supabase
      .from("articles")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),

    supabase
      .from("articles")
      .select("id", { count: "exact", head: true })
      .eq("status", "draft"),

    supabase
      .from("articles")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(5),
  ]);

  const totalArticles = totalResult.count || 0;
  const publishedArticles = publishedResult.count || 0;
  const draftArticles = draftsResult.count || 0;

  const recentArticles = recentResult.data || [];

  const {
  data: analyticsData,
  error: analyticsError,
} = await supabase.rpc(
  "get_publication_analytics"
);

const totalViews = Number(
  analyticsData?.total_views || 0
);

  const databaseError =
    totalResult.error ||
    publishedResult.error ||
    draftsResult.error ||
    recentResult.error;

  const publishedPercentage = totalArticles
    ? Math.round((publishedArticles / totalArticles) * 100)
    : 0;

  const draftPercentage = totalArticles
    ? Math.round((draftArticles / totalArticles) * 100)
    : 0;

  const stats = [
    {
      label: "Total articles",
      value: totalResult.error ? "—" : totalArticles,
      description: "All your editorial content",
      icon: Files,
      color: "text-[#d5ad65]",
      background: "bg-[#d5ad65]/10",
      href: "/admin/articles",
    },
    {
      label: "Published",
      value: publishedResult.error ? "—" : publishedArticles,
      description: "Live on your website",
      icon: CircleCheck,
      color: "text-green-400",
      background: "bg-green-500/10",
      href: "/admin/articles",
    },
    {
      label: "Draft articles",
      value: draftsResult.error ? "—" : draftArticles,
      description: "Waiting to be published",
      icon: FileText,
      color: "text-yellow-400",
      background: "bg-yellow-500/10",
      href: "/admin/drafts",
    },
    {
  label: "Total views",
  value: analyticsError
    ? "-"
    : totalViews.toLocaleString("en-GB"),
  description: "Lifetime article views",
  icon: Eye,
  color: "text-blue-400",
  background: "bg-blue-500/10",
  href: "/admin/analytics",
},
  ];

  const quickActions = [
    {
      title: "Write article",
      description: "Create your next story",
      icon: SquarePen,
      href: "/admin/articles/new",
    },
    {
      title: "Manage articles",
      description: "Edit and organise content",
      icon: Files,
      href: "/admin/articles",
    },
    {
      title: "View drafts",
      description: "Continue unfinished stories",
      icon: FileText,
      href: "/admin/drafts",
    },
    {
      title: "Visit website",
      description: "Explore your public website",
      icon: Globe,
      href: "/",
    },
  ];

  return (
    <main className="min-h-screen text-white">

      <div className="max-w-[1450px] mx-auto px-[16px] md:px-[30px] py-[28px]">

        {/* PAGE HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-[20px] mb-[30px]">

          <div>

            <div className="flex items-center gap-[8px] mb-[10px]">

              <span className="w-[7px] h-[7px] rounded-full bg-[#d5ad65]" />

              <span className="text-[10px] uppercase tracking-[2px] font-semibold text-[#d5ad65]">
                Editorial workspace
              </span>

            </div>

            <h1 className="text-[28px] md:text-[34px] font-bold tracking-tight">
              Welcome back.
            </h1>

            <p className="text-[13px] text-slate-400 mt-[8px]">
              Here is what is happening with your publication.
            </p>

          </div>

          <Link
            href="/admin/articles/new"
            className="inline-flex items-center gap-[9px] bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] rounded-lg px-[18px] py-[12px] text-[13px] font-bold transition"
          >
            <Plus size={18} />
            New article
          </Link>

        </div>

        {/* DATABASE ERROR */}

        {databaseError && (
          <div
            role="alert"
            className="flex items-center gap-[10px] bg-red-500/10 border border-red-500/30 rounded-lg p-[16px] text-red-400 text-sm mb-[24px]"
          >
            <AlertCircle size={18} />
            Unable to retrieve some dashboard statistics.
          </div>
        )}

        {/* STATISTICS CARDS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-[18px] mb-[26px]">

          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="bg-[#101a2c] border border-slate-800 rounded-xl p-[20px] transition hover:border-slate-700"
              >

                <div className="flex items-center justify-between gap-[12px]">

                  <div className={`w-[42px] h-[42px] rounded-lg flex items-center justify-center ${item.background}`}>

                    <Icon
                      size={21}
                      className={item.color}
                    />

                  </div>

                  {item.href && (
                    <Link
                      href={item.href}
                      aria-label={`View ${item.label.toLowerCase()}`}
                      className="text-slate-500 hover:text-[#d5ad65]"
                    >
                      <ArrowUpRight size={18} />
                    </Link>
                  )}

                </div>

                <p className="text-[12px] text-slate-400 mt-[20px]">
                  {item.label}
                </p>

                <h2 className="text-[32px] font-bold mt-[8px] tracking-tight">
                  {item.value}
                </h2>

                <p className="text-[11px] text-slate-500 mt-[8px]">
                  {item.description}
                </p>

              </div>
            );
          })}

        </div>

        {/* CONTENT OVERVIEW */}

        <section className="bg-[#101a2c] border border-slate-800 rounded-xl mb-[26px]">

          <div className="flex items-center justify-between gap-[12px] border-b border-slate-800 px-[20px] py-[18px]">

            <div className="flex items-center gap-[10px]">

              <Layers3
                size={19}
                className="text-[#d5ad65]"
              />

              <h2 className="text-[15px] font-semibold">
                Content overview
              </h2>

            </div>

            <span className="text-[11px] text-slate-500">
              Publication status
            </span>

          </div>

          <div className="p-[24px]">

            <div className="flex flex-wrap justify-between items-end gap-[15px] mb-[22px]">

              <div>

                <p className="text-[12px] text-slate-400">
                  Publication progress
                </p>

                <h3 className="text-[36px] font-bold mt-[8px] text-[#d5ad65]">
                  {databaseError ? "—" : `${publishedPercentage}%`}
                </h3>

              </div>

              <p className="text-[12px] text-slate-500">
                {databaseError
                  ? "Statistics unavailable"
                  : `${publishedArticles} of ${totalArticles} articles published`}
              </p>

            </div>

            <div className="h-[12px] bg-slate-800 rounded-full overflow-hidden flex">

              {!databaseError && (
                <>
                  <div
                    className="bg-[#d5ad65] h-full"
                    style={{
                      width: `${publishedPercentage}%`,
                    }}
                  />

                  <div
                    className="bg-slate-600 h-full"
                    style={{
                      width: `${draftPercentage}%`,
                    }}
                  />
                </>
              )}

            </div>

            <div className="flex flex-wrap items-center gap-[24px] mt-[20px]">

              <div className="flex items-center gap-[8px]">

                <span className="w-[9px] h-[9px] rounded-full bg-[#d5ad65]" />

                <span className="text-[12px] text-slate-400">
                  Published
                </span>

              </div>

              <div className="flex items-center gap-[8px]">

                <span className="w-[9px] h-[9px] rounded-full bg-slate-600" />

                <span className="text-[12px] text-slate-400">
                  Drafts
                </span>

              </div>

            </div>

          </div>

        </section>

        {/* RECENT ARTICLES */}

        <section className="bg-[#101a2c] border border-slate-800 rounded-xl overflow-hidden mb-[30px]">

          <div className="flex items-center justify-between gap-[12px] border-b border-slate-800 px-[20px] py-[18px]">

            <div className="flex items-center gap-[10px]">

              <Clock3
                size={19}
                className="text-[#d5ad65]"
              />

              <h2 className="text-[15px] font-semibold">
                Recent articles
              </h2>

            </div>

            <Link
              href="/admin/articles"
              className="flex items-center gap-[6px] text-[12px] text-[#d5ad65]"
            >
              View all
              <ArrowUpRight size={14} />
            </Link>

          </div>

          {recentResult.error ? (

            <div className="p-[30px] text-sm text-red-400">
              Unable to retrieve recent articles.
            </div>

          ) : recentArticles.length === 0 ? (

            <div className="py-[60px] px-[20px] text-center">

              <FileText
                size={38}
                className="mx-auto text-slate-600 mb-[18px]"
              />

              <h3 className="text-lg font-semibold">
                No articles yet
              </h3>

              <p className="text-sm text-slate-500 mt-[10px]">
                Start creating content for your publication.
              </p>

              <Link
                href="/admin/articles/new"
                className="inline-block text-[#d5ad65] text-sm mt-[20px]"
              >
                Create your first article
              </Link>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full text-left">

                <thead className="bg-[#0b1322]">

                  <tr className="text-[11px] text-slate-500 uppercase tracking-wider">

                    <th className="px-[20px] py-[14px]">
                      Article
                    </th>

                    <th className="px-[16px] py-[14px]">
                      Category
                    </th>

                    <th className="px-[16px] py-[14px]">
                      Status
                    </th>

                    <th className="px-[16px] py-[14px]">
                      Updated
                    </th>

                    <th className="px-[16px] py-[14px]">
                      Action
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {recentArticles.map((article) => (

                    <tr
                      key={article.id}
                      className="border-t border-slate-800 hover:bg-slate-800/20 transition"
                    >

                      <td className="px-[20px] py-[18px] min-w-[250px]">

                        <div className="flex items-center gap-[12px]">

                          {article.cover_image ? (

                            <img
                              src={article.cover_image}
                              alt={article.title}
                              className="w-[52px] h-[48px] object-cover rounded-lg shrink-0"
                            />

                          ) : (

                            <div className="w-[52px] h-[48px] bg-[#192438] rounded-lg flex items-center justify-center shrink-0">

                              <FileText
                                size={20}
                                className="text-[#d5ad65]"
                              />

                            </div>

                          )}

                          <div className="min-w-0">

                            <Link
                              href={`/admin/articles/edit?id=${article.id}`}
                              className="text-[13px] font-medium hover:text-[#d5ad65]"
                            >
                              {article.title}
                            </Link>

                            <p className="text-[10px] text-slate-500 mt-[5px]">
                              {article.author || "Kloptic Editorial"}
                            </p>

                          </div>

                        </div>

                      </td>

                      <td className="px-[16px] py-[18px] text-[12px] text-slate-400">
                        {article.category}
                      </td>

                      <td className="px-[16px] py-[18px]">

                        <span className={`inline-flex items-center gap-[6px] rounded-full px-[10px] py-[5px] text-[10px] font-medium ${
                          article.status === "published"
                            ? "bg-green-500/10 text-green-400"
                            : "bg-yellow-500/10 text-yellow-400"
                        }`}>

                          <span className={`w-[6px] h-[6px] rounded-full ${
                            article.status === "published"
                              ? "bg-green-400"
                              : "bg-yellow-400"
                          }`} />

                          {article.status === "published"
                            ? "Published"
                            : "Draft"}

                        </span>

                      </td>

                      <td className="px-[16px] py-[18px] text-[12px] text-slate-500 whitespace-nowrap">

                        {new Date(
                          article.updated_at || article.created_at
                        ).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}

                      </td>

                      <td className="px-[16px] py-[18px]">

                        <Link
                          href={`/admin/articles/edit?id=${article.id}`}
                          className="inline-flex items-center gap-[6px] text-[12px] text-[#d5ad65] hover:text-white"
                        >
                          <SquarePen size={14} />
                          Edit
                        </Link>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </section>

        {/* QUICK ACTIONS */}

        <section>

          <div className="mb-[18px]">

            <h2 className="text-[18px] font-semibold">
              Quick actions
            </h2>

            <p className="text-[12px] text-slate-500 mt-[5px]">
              Shortcuts to your everyday tasks.
            </p>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-[18px]">

            {quickActions.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  target={item.href === "/" ? "_blank" : undefined}
                  rel={item.href === "/" ? "noopener noreferrer" : undefined}
                  className="group bg-[#101a2c] hover:bg-[#192438] border border-slate-800 hover:border-[#d5ad65]/40 rounded-xl p-[20px] transition"
                >

                  <div className="flex items-center justify-between">

                    <div className="w-[40px] h-[40px] rounded-lg bg-[#d5ad65]/10 flex items-center justify-center">

                      <Icon
                        size={20}
                        className="text-[#d5ad65]"
                      />

                    </div>

                    <ArrowUpRight
                      size={17}
                      className="text-slate-600 group-hover:text-[#d5ad65] transition"
                    />

                  </div>

                  <h3 className="text-[14px] font-semibold mt-[18px]">
                    {item.title}
                  </h3>

                  <p className="text-[11px] text-slate-500 mt-[6px]">
                    {item.description}
                  </p>

                </Link>
              );
            })}

          </div>

        </section>

        {/* FOOTER */}

        <footer className="flex flex-wrap justify-between gap-[12px] mt-[35px] pt-[24px] border-t border-slate-800 text-[11px] text-slate-500">

          <span>
            © 2026 Kloptic Editorial Workspace
          </span>

          <span>
            Know more. See further.
          </span>

        </footer>

      </div>

    </main>
  );
}