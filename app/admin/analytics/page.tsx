import Link from "next/link";
import { redirect } from "next/navigation";

import {
  Eye,
  Activity,
  CalendarDays,
  ChartNoAxesColumn,
  TrendingUp,
  ArrowUpRight,
  FileText,
  Layers3,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { createClient } from "../../../lib/supabase/server";

type DailyView = {
  date: string;
  views: number;
};

type TopArticle = {
  id: string;
  title: string;
  slug: string;
  category: string;
  status: string;
  views: number;
};

type CategoryView = {
  category: string;
  views: number;
  articles: number;
};

type AnalyticsData = {
  total_views: number;
  today_views: number;
  last_7_days: number;
  last_30_days: number;
  daily_views: DailyView[];
  top_articles: TopArticle[];
  category_views: CategoryView[];
};

// FORMAT NUMBERS

function formatNumber(value: number) {
  return Number(value || 0).toLocaleString("en-GB");
}

// FORMAT CHART DATES

function formatDay(date: string) {
  return new Date(
    `${date}T12:00:00Z`
  ).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Africa/Lagos",
  });
}

// ANALYTICS PAGE

export default async function AnalyticsPage() {
  const supabase = await createClient();

  // ADMIN AUTHENTICATION

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (
    !user ||
    user.id !== process.env.NEXT_PUBLIC_ADMIN_UID
  ) {
    redirect("/admin/login");
  }

  // FETCH ANALYTICS FROM SUPABASE

  const { data, error } = await supabase.rpc(
    "get_publication_analytics"
  );

  // DETAILED ERROR HANDLING

  if (error || !data) {
    console.error("Analytics RPC error:", error);

    return (
      <main className="min-h-screen text-white">

        <div className="max-w-[1450px] mx-auto px-[16px] md:px-[30px] py-[28px]">

          <header className="mb-[28px]">

            <p className="text-[10px] uppercase tracking-[2px] text-[#d5ad65] font-semibold mb-[10px]">
              Editorial insights
            </p>

            <h1 className="text-[28px] md:text-[34px] font-bold">
              Publication analytics
            </h1>

            <p className="text-[13px] text-slate-400 mt-[8px]">
              Understand how readers engage with your content.
            </p>

          </header>

          {/* ERROR PANEL */}

          <section className="bg-[#101a2c] border border-red-500/30 rounded-xl overflow-hidden">

            <div className="flex items-center gap-[12px] bg-red-500/10 border-b border-red-500/20 px-[24px] py-[20px]">

              <AlertCircle
                size={24}
                className="text-red-400 shrink-0"
              />

              <div>

                <h2 className="text-[16px] text-red-400 font-semibold">
                  Analytics connection error
                </h2>

                <p className="text-[12px] text-slate-400 mt-[5px]">
                  Unable to retrieve your publication statistics.
                </p>

              </div>

            </div>

            <div className="p-[24px] flex flex-col gap-[20px]">

              {/* ERROR MESSAGE */}

              <div>

                <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-[8px]">
                  Error message
                </p>

                <div className="bg-[#0b1322] border border-slate-800 rounded-lg p-[14px] text-[13px] text-red-400 break-words">

                  {error?.message || "No analytics data returned."}

                </div>

              </div>

              {/* ERROR CODE */}

              <div>

                <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-[8px]">
                  Error code
                </p>

                <div className="bg-[#0b1322] border border-slate-800 rounded-lg p-[14px] text-[13px] text-slate-300">

                  {error?.code || "Unknown"}

                </div>

              </div>

              {/* ERROR DETAILS */}

              <div>

                <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-[8px]">
                  Error details
                </p>

                <div className="bg-[#0b1322] border border-slate-800 rounded-lg p-[14px] text-[13px] text-slate-300 break-words">

                  {error?.details || "No additional details."}

                </div>

              </div>

              {/* ERROR HINT */}

              <div>

                <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-[8px]">
                  Suggested solution
                </p>

                <div className="bg-[#0b1322] border border-slate-800 rounded-lg p-[14px] text-[13px] text-slate-300 break-words">

                  {error?.hint || "Verify the analytics SQL function and database permissions."}

                </div>

              </div>

              {/* ERROR ACTIONS */}

              <div className="flex flex-wrap items-center gap-[12px] border-t border-slate-800 pt-[20px]">

                <a
                  href="/admin/analytics"
                  className="inline-flex items-center gap-[8px] bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] rounded-lg px-[18px] py-[11px] text-[13px] font-bold transition"
                >

                  <RefreshCw size={16} />

                  Try again

                </a>

                <Link
                  href="/admin"
                  className="border border-slate-700 rounded-lg px-[18px] py-[11px] text-[13px] text-slate-400 hover:text-white"
                >

                  Back to dashboard

                </Link>

              </div>

            </div>

          </section>

        </div>

      </main>
    );
  }

  // PREPARE ANALYTICS DATA

  const analytics = data as AnalyticsData;

  const dailyViews = analytics.daily_views || [];

  const topArticles = analytics.top_articles || [];

  const categoryViews = analytics.category_views || [];

  const maximumViews = Math.max(
    1,
    ...dailyViews.map((item) => Number(item.views))
  );

  const totalViews = Number(
    analytics.total_views || 0
  );

  const averageDailyViews =
    Number(analytics.last_7_days || 0) / 7;

  // STATISTICS CARDS

  const stats = [
    {
      label: "Total views",
      value: analytics.total_views,
      description: "Lifetime article views",
      icon: Eye,
      color: "text-[#d5ad65]",
      background: "bg-[#d5ad65]/10",
    },
    {
      label: "Views today",
      value: analytics.today_views,
      description: "Today's article traffic",
      icon: Activity,
      color: "text-green-400",
      background: "bg-green-500/10",
    },
    {
      label: "Last 7 days",
      value: analytics.last_7_days,
      description: "Including today",
      icon: CalendarDays,
      color: "text-blue-400",
      background: "bg-blue-500/10",
    },
    {
      label: "Last 30 days",
      value: analytics.last_30_days,
      description: "Including today",
      icon: ChartNoAxesColumn,
      color: "text-purple-400",
      background: "bg-purple-500/10",
    },
  ];

  const panelStyle =
    "bg-[#101a2c] border border-slate-800 rounded-xl overflow-hidden";

  return (
    <main className="min-h-screen text-white">

      <div className="max-w-[1450px] mx-auto px-[16px] md:px-[30px] py-[28px]">

        {/* PAGE HEADER */}

        <header className="flex flex-wrap items-center justify-between gap-[20px] mb-[28px]">

          <div>

            <p className="text-[10px] uppercase tracking-[2px] text-[#d5ad65] font-semibold mb-[10px]">
              Editorial insights
            </p>

            <h1 className="text-[28px] md:text-[34px] font-bold tracking-tight">
              Publication analytics
            </h1>

            <p className="text-[13px] text-slate-400 mt-[8px]">
              Understand how readers engage with your content.
            </p>

          </div>

          <div className="flex flex-wrap items-center gap-[12px]">

            {/* CONNECTION STATUS */}

            <div className="flex items-center gap-[8px] border border-slate-700 rounded-lg px-[14px] py-[10px]">

              <span className="w-[8px] h-[8px] bg-green-400 rounded-full" />

              <span className="text-[12px] text-slate-400">
                Analytics connected
              </span>

            </div>

            {/* REFRESH BUTTON */}

            <a
              href="/admin/analytics"
              className="flex items-center gap-[8px] border border-slate-700 rounded-lg px-[14px] py-[10px] text-[12px] text-slate-400 hover:text-[#d5ad65] hover:border-[#d5ad65] transition"
            >

              <RefreshCw size={15} />

              Refresh

            </a>

          </div>

        </header>

        {/* STATISTICS CARDS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-[18px] mb-[26px]">

          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="bg-[#101a2c] border border-slate-800 rounded-xl p-[20px]"
              >

                <div
                  className={`w-[42px] h-[42px] rounded-lg flex items-center justify-center ${item.background}`}
                >

                  <Icon
                    size={21}
                    className={item.color}
                  />

                </div>

                <p className="text-[12px] text-slate-400 mt-[20px]">

                  {item.label}

                </p>

                <h2 className="text-[32px] font-bold mt-[8px] tracking-tight">

                  {formatNumber(item.value)}

                </h2>

                <p className="text-[11px] text-slate-500 mt-[8px]">

                  {item.description}

                </p>

              </div>
            );
          })}

        </div>

        {/* DAILY TRAFFIC CHART */}

        <section className={`${panelStyle} mb-[26px]`}>

          <div className="flex flex-wrap items-center justify-between gap-[12px] border-b border-slate-800 px-[20px] py-[18px]">

            <div className="flex items-center gap-[10px]">

              <TrendingUp
                size={19}
                className="text-[#d5ad65]"
              />

              <h2 className="text-[15px] font-semibold">
                Article traffic
              </h2>

            </div>

            <span className="text-[11px] text-slate-500">
              Last 7 days
            </span>

          </div>

          <div className="p-[20px] md:p-[26px]">

            <div className="flex flex-wrap items-center justify-between gap-[20px] mb-[30px]">

              <div>

                <p className="text-[12px] text-slate-400">
                  Weekly article views
                </p>

                <h3 className="text-[32px] font-bold text-[#d5ad65] mt-[8px]">

                  {formatNumber(analytics.last_7_days)}

                </h3>

              </div>

              <div>

                <p className="text-[12px] text-slate-400">
                  Daily average
                </p>

                <h3 className="text-[26px] font-bold mt-[8px]">

                  {averageDailyViews.toFixed(1)}

                </h3>

              </div>

            </div>

            {/* BAR CHART */}

            <div className="overflow-x-auto">

              <div className="min-w-[420px]">

                <div className="relative h-[240px] border-b border-slate-700">

                  {/* CHART GRID */}

                  <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">

                    {[100, 75, 50, 25, 0].map((item) => (

                      <div
                        key={item}
                        className="border-t border-dashed border-slate-800 w-full"
                      />

                    ))}

                  </div>

                  {/* CHART BARS */}

                  <div className="relative z-10 h-full grid grid-cols-7 items-end gap-[12px] md:gap-[24px] px-[10px]">

                    {dailyViews.map((item) => {

                      const height =
                        Number(item.views) > 0
                          ? (Number(item.views) /
                              maximumViews) * 85
                          : 0;

                      return (
                        <div
                          key={item.date}
                          className="relative h-full flex flex-col justify-end items-center"
                        >

                          <div
                            className="w-full max-w-[70px] bg-[#d5ad65] hover:bg-[#e5bf7b] rounded-t-lg relative transition-colors"
                            style={{
                              height: `${height}%`,
                            }}
                            title={`${formatDay(item.date)}: ${item.views} views`}
                          >

                            <span className="absolute left-1/2 -translate-x-1/2 -top-[24px] text-[11px] text-slate-300 font-medium">

                              {formatNumber(item.views)}

                            </span>

                          </div>

                        </div>
                      );
                    })}

                  </div>

                </div>

                {/* DATE LABELS */}

                <div className="grid grid-cols-7 gap-[12px] md:gap-[24px] px-[10px] mt-[14px]">

                  {dailyViews.map((item) => (

                    <div
                      key={item.date}
                      className="text-center text-[10px] md:text-[11px] text-slate-500"
                    >

                      {formatDay(item.date)}

                    </div>

                  ))}

                </div>

              </div>

            </div>

            {/* EMPTY TRAFFIC STATE */}

            {Number(analytics.last_7_days) === 0 && (

              <p className="text-center text-[12px] text-slate-500 mt-[24px]">

                Traffic will appear here as readers visit your articles.

              </p>

            )}

          </div>

        </section>

        {/* TOP ARTICLES AND CATEGORY PERFORMANCE */}

        <div className="grid grid-cols-1 xl:grid-cols-[1.5fr_1fr] gap-[24px] items-start">

          {/* MOST READ ARTICLES */}

          <section className={panelStyle}>

            <div className="flex items-center justify-between gap-[12px] border-b border-slate-800 px-[20px] py-[18px]">

              <div className="flex items-center gap-[10px]">

                <FileText
                  size={19}
                  className="text-[#d5ad65]"
                />

                <h2 className="text-[15px] font-semibold">
                  Most-read articles
                </h2>

              </div>

              <span className="text-[11px] text-slate-500">
                All time
              </span>

            </div>

            {/* EMPTY STATE */}

            {topArticles.length === 0 ? (

              <div className="text-center py-[60px] px-[20px]">

                <Eye
                  size={36}
                  className="mx-auto text-slate-600 mb-[16px]"
                />

                <p className="text-[14px] font-medium">
                  No article views yet
                </p>

                <p className="text-[12px] text-slate-500 mt-[8px]">
                  Popular stories will appear here.
                </p>

                <Link
                  href="/admin/articles"
                  className="inline-block text-[12px] text-[#d5ad65] mt-[18px]"
                >
                  Manage articles
                </Link>

              </div>

            ) : (

              <div className="divide-y divide-slate-800">

                {topArticles.map((article, index) => (

                  <div
                    key={article.id}
                    className="flex items-center gap-[14px] p-[18px] hover:bg-slate-800/20 transition"
                  >

                    {/* ARTICLE RANK */}

                    <div className="w-[35px] h-[35px] shrink-0 rounded-lg bg-[#d5ad65]/10 flex items-center justify-center text-[#d5ad65] font-bold text-[12px]">

                      {String(index + 1).padStart(2, "0")}

                    </div>

                    {/* ARTICLE INFORMATION */}

                    <div className="flex-1 min-w-0">

                      <Link
                        href={`/admin/articles/edit?id=${article.id}`}
                        className="text-[13px] font-medium hover:text-[#d5ad65]"
                      >

                        {article.title}

                      </Link>

                      <p className="text-[11px] text-slate-500 mt-[5px]">

                        {article.category}

                        {article.status === "draft"
                          ? " · Draft"
                          : ""}

                      </p>

                    </div>

                    {/* VIEW COUNT */}

                    <div className="flex items-center gap-[7px] text-[12px] text-slate-300">

                      <Eye
                        size={15}
                        className="text-slate-500"
                      />

                      {formatNumber(article.views)}

                    </div>

                    {/* PUBLIC ARTICLE LINK */}

                    {article.status === "published" && (

                      <Link
                        href={`/articles/${article.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View ${article.title}`}
                        className="text-slate-500 hover:text-[#d5ad65]"
                      >

                        <ArrowUpRight size={16} />

                      </Link>

                    )}

                  </div>

                ))}

              </div>

            )}

          </section>

          {/* CATEGORY PERFORMANCE */}

          <section className={panelStyle}>

            <div className="flex items-center gap-[10px] border-b border-slate-800 px-[20px] py-[18px]">

              <Layers3
                size={19}
                className="text-[#d5ad65]"
              />

              <h2 className="text-[15px] font-semibold">
                Category performance
              </h2>

            </div>

            <div className="p-[22px] flex flex-col gap-[24px]">

              {/* EMPTY STATE */}

              {categoryViews.length === 0 && (

                <div className="text-center py-[30px]">

                  <Layers3
                    size={34}
                    className="mx-auto text-slate-600 mb-[14px]"
                  />

                  <p className="text-[13px] text-slate-500">
                    No category statistics available yet.
                  </p>

                </div>

              )}

              {/* CATEGORY STATISTICS */}

              {categoryViews.map((item) => {

                const percentage =
                  totalViews > 0
                    ? (Number(item.views) / totalViews) * 100
                    : 0;

                return (
                  <div key={item.category}>

                    <div className="flex flex-wrap items-center justify-between gap-[8px] mb-[10px]">

                      <p className="text-[12px] font-medium">

                        {item.category}

                      </p>

                      <span className="text-[11px] text-slate-400">

                        {formatNumber(item.views)} views

                      </span>

                    </div>

                    {/* PROGRESS BAR */}

                    <div className="w-full h-[8px] bg-slate-800 rounded-full overflow-hidden">

                      <div
                        className="h-full bg-[#d5ad65] rounded-full"
                        style={{
                          width: `${Math.min(
                            100,
                            percentage
                          )}%`,
                        }}
                      />

                    </div>

                    <div className="flex items-center justify-between mt-[8px]">

                      <span className="text-[10px] text-slate-500">

                        {formatNumber(item.articles)} articles

                      </span>

                      <span className="text-[10px] text-[#d5ad65]">

                        {percentage.toFixed(1)}%

                      </span>

                    </div>

                  </div>
                );
              })}

            </div>

          </section>

        </div>

        {/* ANALYTICS INFORMATION */}

        <div className="bg-[#101a2c] border border-slate-800 rounded-xl p-[20px] mt-[26px]">

          <div className="flex items-start gap-[12px]">

            <Activity
              size={20}
              className="text-[#d5ad65] shrink-0"
            />

            <div>

              <h3 className="text-[13px] font-semibold">
                About your analytics
              </h3>

              <p className="text-[12px] text-slate-500 leading-relaxed mt-[8px]">

                Statistics represent recorded article views,
                not unique visitors. Daily reporting uses
                the Africa/Lagos timezone. Refresh this page
                to retrieve updated statistics.

              </p>

            </div>

          </div>

        </div>

        {/* WORKSPACE FOOTER */}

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