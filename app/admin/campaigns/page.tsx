import Link from "next/link";
import { redirect } from "next/navigation";

import {
  Mail,
  Plus,
  FileText,
  Send,
  Users,
  Clock,
  Pencil,
  AlertCircle,
  ArrowUpRight,
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import { createClient } from "../../../lib/supabase/server";
import DeleteCampaign from "../../../components/admin/DeleteCampaign";

type Props = {
  searchParams: Promise<{
    search?: string;
    status?: string;
    page?: string;
  }>;
};

const statuses = [
  "draft",
  "queued",
  "sending",
  "sent",
  "failed",
];

function formatDate(date: string | null) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  });
}

function getStatusStyle(status: string) {
  switch (status) {
    case "sent":
      return "bg-green-500/10 text-green-400 border-green-500/20";

    case "queued":
      return "bg-purple-500/10 text-purple-400 border-purple-500/20";

    case "sending":
      return "bg-blue-500/10 text-blue-400 border-blue-500/20";

    case "failed":
      return "bg-red-500/10 text-red-400 border-red-500/20";

    default:
      return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
  }
}

export default async function CampaignsPage({
  searchParams,
}: Props) {
  const supabase = await createClient();

  // VERIFY ADMIN ACCESS

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (
    authError ||
    !user ||
    user.id !== process.env.NEXT_PUBLIC_ADMIN_UID
  ) {
    redirect("/admin/login");
  }

  const params = await searchParams;

  // SEARCH AND FILTERS

  const search =
    typeof params.search === "string"
      ? params.search.trim().slice(0, 150)
      : "";

  const status =
    typeof params.status === "string" &&
    statuses.includes(params.status)
      ? params.status
      : "";

  const requestedPage = Math.max(
    1,
    Number.parseInt(params.page || "1", 10) || 1
  );

  const pageSize = 15;

  function filteredQuery() {
    let query = supabase
      .from("newsletter_campaigns")
      .select(
        "id, title, subject, status, recipients_count, sent_count, failed_count, created_at, sent_at",
        { count: "exact" }
      );

    if (search) {
      const escapedSearch = search.replace(
        /[\\%_]/g,
        "\\$&"
      );

      query = query.ilike(
        "title",
        `%${escapedSearch}%`
      );
    }

    if (status) {
      query = query.eq("status", status);
    }

    return query;
  }

  // RETRIEVE STATISTICS

  const [
    totalResult,
    draftResult,
    sentResult,
    subscriberResult,
    queuedResult,
    filteredResult,
  ] = await Promise.all([
    supabase
      .from("newsletter_campaigns")
      .select("id", {
        count: "exact",
        head: true,
      }),

    supabase
      .from("newsletter_campaigns")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("status", "draft"),

    supabase
      .from("newsletter_campaigns")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("status", "sent"),

    supabase
      .from("newsletter_subscribers")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("status", "active")
      .not("confirmed_at", "is", null),

    supabase
      .from("newsletter_campaigns")
      .select("id", {
        count: "exact",
        head: true,
      })
      .in("status", ["queued", "sending"]),

    filteredQuery().range(0, 0),
  ]);

  // PAGINATION

  const filteredCount = filteredResult.count || 0;

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCount / pageSize)
  );

  const currentPage = Math.min(
    requestedPage,
    totalPages
  );

  const from = (currentPage - 1) * pageSize;

  const campaignResult = await filteredQuery()
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, from + pageSize - 1);

  const campaigns = campaignResult.data || [];

  const databaseError =
    campaignResult.error ||
    totalResult.error ||
    draftResult.error ||
    sentResult.error ||
    subscriberResult.error ||
    queuedResult.error ||
    filteredResult.error;

  const sendingEnabled =
    process.env.NEWSLETTER_SENDING_ENABLED === "true";

  // STATISTICS CARDS

  const stats = [
    {
      label: "Total campaigns",
      value: totalResult.count || 0,
      icon: Mail,
      color: "text-[#d5ad65]",
      background: "bg-[#d5ad65]/10",
      description: "All newsletter campaigns",
    },
    {
      label: "Draft campaigns",
      value: draftResult.count || 0,
      icon: FileText,
      color: "text-yellow-400",
      background: "bg-yellow-500/10",
      description: "Campaigns in preparation",
    },
    {
      label: "Queued campaigns",
      value: queuedResult.count || 0,
      icon: Clock,
      color: "text-purple-400",
      background: "bg-purple-500/10",
      description: "Awaiting or processing delivery",
    },
    {
      label: "Sent campaigns",
      value: sentResult.count || 0,
      icon: Send,
      color: "text-green-400",
      background: "bg-green-500/10",
      description: "Successfully processed campaigns",
    },
    {
      label: "Active audience",
      value: subscriberResult.count || 0,
      icon: Users,
      color: "text-blue-400",
      background: "bg-blue-500/10",
      description: "Confirmed subscribers",
    },
  ];

  function pageLink(page: number) {
    const query = new URLSearchParams();

    if (search) query.set("search", search);
    if (status) query.set("status", status);

    query.set("page", String(page));

    return `/admin/campaigns?${query.toString()}`;
  }

  const inputStyle =
    "bg-[#0b1322] border border-slate-700 rounded-lg px-4 py-3 text-[13px] text-white outline-none focus:border-[#d5ad65] transition";

  return (
    <main className="min-h-screen text-white">
      <div className="max-w-[1450px] mx-auto px-[16px] md:px-[30px] py-[28px]">

        {/* PAGE HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-5 mb-8">

          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-[7px] h-[7px] rounded-full bg-[#d5ad65]" />

              <span className="text-[10px] text-[#d5ad65] tracking-[2px] uppercase font-semibold">
                Newsletter workspace
              </span>
            </div>

            <h1 className="text-[28px] md:text-[32px] font-bold tracking-tight">
              Email campaigns
            </h1>

            <p className="text-[13px] text-slate-400 mt-2">
              Create meaningful newsletters and connect
              with your audience.
            </p>
          </div>

          <Link
            href="/admin/campaigns/new"
            className="inline-flex items-center gap-2 bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] font-bold rounded-lg px-5 py-3 text-[13px] transition"
          >
            <Plus size={18} />
            Create campaign
          </Link>

        </div>

        {/* DATABASE ERROR */}

        {databaseError && (
          <div
            role="alert"
            className="flex items-center gap-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-4 mb-6 text-[13px]"
          >
            <AlertCircle size={19} className="shrink-0" />
            Unable to retrieve some campaign data.
          </div>
        )}

        {/* STATISTICS CARDS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5 gap-4 mb-7">

          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="bg-[#101a2c] border border-slate-800 rounded-xl p-5"
              >
                <div
                  className={`w-11 h-11 flex items-center justify-center rounded-lg mb-4 ${item.background} ${item.color}`}
                >
                  <Icon size={21} />
                </div>

                <p className="text-[12px] text-slate-400">
                  {item.label}
                </p>

                <h2
                  className={`text-[30px] font-bold mt-2 ${item.color}`}
                >
                  {databaseError
                    ? "—"
                    : item.value.toLocaleString("en-GB")}
                </h2>

                <p className="text-[11px] text-slate-500 mt-2">
                  {item.description}
                </p>
              </div>
            );
          })}

        </div>

        {/* DELIVERY READINESS */}

        <section className="bg-[#101a2c] border border-slate-800 rounded-xl p-6 mb-7">

          <div className="flex flex-wrap items-start justify-between gap-5">

            <div className="flex items-start gap-4">

              <div className="w-12 h-12 rounded-xl bg-[#d5ad65]/10 text-[#d5ad65] flex items-center justify-center shrink-0">
                <ShieldCheck size={23} />
              </div>

              <div>

                <h2 className="text-[16px] font-semibold">
                  Newsletter delivery configuration
                </h2>

                <p
                  className={`text-[13px] font-medium mt-2 ${
                    sendingEnabled
                      ? "text-green-400"
                      : "text-yellow-400"
                  }`}
                >
                  {sendingEnabled
                    ? "Sending enabled"
                    : "Bulk sending disabled"}
                </p>

                <p className="text-[12px] text-slate-500 mt-2 leading-relaxed max-w-[600px]">
                  Campaign delivery includes confirmed active
                  subscribers only. Pending and unsubscribed
                  readers are excluded.
                </p>

              </div>

            </div>

            <Link
              href="/admin/subscribers"
              className="flex items-center gap-2 text-[13px] text-[#d5ad65] hover:underline"
            >
              Manage subscribers
              <ArrowUpRight size={16} />
            </Link>

          </div>

        </section>

        {/* CAMPAIGN DIRECTORY */}

        <section className="bg-[#101a2c] border border-slate-800 rounded-xl overflow-hidden">

          <div className="p-6 border-b border-slate-800">

            <h2 className="text-[16px] font-semibold">
              Campaign history
            </h2>

            <p className="text-[12px] text-slate-500 mt-2">
              {databaseError
                ? "Campaign history unavailable"
                : `${filteredCount} matching campaigns`}
            </p>

            {/* SEARCH AND FILTERS */}

            <form
              action="/admin/campaigns"
              method="GET"
              className="flex flex-wrap gap-3 mt-5"
            >

              <div className="relative flex-1 min-w-[200px]">

                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type="search"
                  name="search"
                  defaultValue={search}
                  maxLength={150}
                  placeholder="Search campaign name..."
                  aria-label="Search campaigns"
                  className={`${inputStyle} w-full pl-10`}
                />

              </div>

              <select
                name="status"
                defaultValue={status}
                aria-label="Campaign status"
                className={`${inputStyle} capitalize`}
              >
                <option value="">All statuses</option>

                {statuses.map((item) => (
                  <option key={item} value={item}>
                    {item.charAt(0).toUpperCase() +
                      item.slice(1)}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] font-semibold rounded-lg px-5 py-3 text-[13px]"
              >
                Apply filters
              </button>

              <Link
                href="/admin/campaigns"
                className="inline-flex items-center gap-2 border border-slate-700 rounded-lg px-4 py-3 text-[12px] text-slate-400 hover:text-white"
              >
                <RefreshCw size={14} />
                Reset
              </Link>

            </form>

          </div>

          {/* CAMPAIGN TABLE */}

          <div className="overflow-x-auto">

            <table className="w-full min-w-[1050px] text-left">

              <thead className="bg-[#0b1322]">

                <tr className="text-[11px] text-slate-500 uppercase tracking-wider">

                  {[
                    "Campaign",
                    "Status",
                    "Recipients",
                    "Accepted",
                    "Failures",
                    "Created",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-5 py-4"
                    >
                      {heading}
                    </th>
                  ))}

                </tr>

              </thead>

              <tbody>

                {campaigns.map((campaign) => (

                  <tr
                    key={campaign.id}
                    className="border-b border-slate-800 hover:bg-[#152136] transition"
                  >

                    <td className="px-5 py-5">

                      <div className="flex items-center gap-3">

                        <div className="w-10 h-10 rounded-lg bg-[#d5ad65]/10 text-[#d5ad65] flex items-center justify-center shrink-0">
                          <Mail size={19} />
                        </div>

                        <div className="min-w-0">

                          <p className="text-[13px] font-semibold max-w-[280px] truncate">
                            {campaign.title}
                          </p>

                          <p className="text-[11px] text-slate-500 mt-1 max-w-[280px] truncate">
                            {campaign.subject}
                          </p>

                        </div>

                      </div>

                    </td>

                    <td className="px-5 py-5">

                      <span
                        className={`inline-flex rounded-full border px-3 py-1 text-[10px] capitalize ${getStatusStyle(campaign.status)}`}
                      >
                        {campaign.status}
                      </span>

                    </td>

                    <td className="px-5 py-5 text-[13px] text-slate-400">
                      {campaign.recipients_count.toLocaleString("en-GB")}
                    </td>

                    <td className="px-5 py-5 text-[13px] text-green-400">
                      {campaign.sent_count.toLocaleString("en-GB")}
                    </td>

                    <td className="px-5 py-5 text-[13px] text-red-400">
                      {campaign.failed_count.toLocaleString("en-GB")}
                    </td>

                    <td className="px-5 py-5 text-[12px] text-slate-400">
                      {formatDate(campaign.created_at)}
                    </td>

                    <td className="px-5 py-5">

                      {campaign.status === "draft" ? (

                        <div className="flex flex-wrap items-center gap-2">

                          <Link
                            href={`/admin/campaigns/edit?id=${campaign.id}`}
                            className="inline-flex items-center gap-2 border border-slate-700 rounded-lg px-3 py-2 text-[11px] text-slate-300 hover:border-[#d5ad65]"
                          >
                            <Pencil size={14} />
                            Edit draft
                          </Link>

                          <DeleteCampaign
                            campaignId={campaign.id}
                            title={campaign.title}
                          />

                        </div>

                      ) : (

                        <Link
                          href={`/admin/campaigns/delivery?id=${campaign.id}`}
                          className="inline-flex items-center gap-2 border border-slate-700 rounded-lg px-3 py-2 text-[11px] text-[#d5ad65] hover:border-[#d5ad65]"
                        >
                          <ArrowUpRight size={14} />
                          View delivery
                        </Link>

                      )}

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

          {/* EMPTY STATE */}

          {!databaseError && campaigns.length === 0 && (

            <div className="flex flex-col items-center text-center px-6 py-16">

              <div className="w-20 h-20 rounded-full bg-[#d5ad65]/10 text-[#d5ad65] flex items-center justify-center mb-5">
                <Mail size={34} />
              </div>

              <h3 className="text-[22px] font-semibold">
                {search || status
                  ? "No matching campaigns"
                  : "Create your first campaign"}
              </h3>

              <p className="text-[13px] text-slate-500 max-w-[380px] leading-relaxed mt-3">
                {search || status
                  ? "Try adjusting your search or status filter."
                  : "Share your latest stories and insights directly with your readers."}
              </p>

              <Link
                href={
                  search || status
                    ? "/admin/campaigns"
                    : "/admin/campaigns/new"
                }
                className="inline-flex items-center gap-2 bg-[#d5ad65] text-[#080f1e] font-semibold rounded-lg px-5 py-3 text-[13px] mt-6"
              >
                {search || status ? (
                  <RefreshCw size={16} />
                ) : (
                  <Plus size={16} />
                )}

                {search || status
                  ? "Clear filters"
                  : "Create first campaign"}
              </Link>

            </div>

          )}

          {/* PAGINATION */}

          {!databaseError && filteredCount > 0 && (

            <div className="flex flex-wrap items-center justify-between gap-4 p-6">

              <p className="text-[12px] text-slate-500">
                Showing {from + 1}–
                {Math.min(from + pageSize, filteredCount)}
                {" "}of {filteredCount} campaigns
              </p>

              <div className="flex items-center gap-3">

                {currentPage > 1 ? (

                  <Link
                    href={pageLink(currentPage - 1)}
                    className="inline-flex items-center gap-1 border border-slate-700 rounded-lg px-3 py-2 text-[12px] text-slate-300"
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </Link>

                ) : (

                  <span className="inline-flex items-center gap-1 border border-slate-800 rounded-lg px-3 py-2 text-[12px] text-slate-600">
                    <ChevronLeft size={16} />
                    Previous
                  </span>

                )}

                <span className="text-[12px] text-slate-400">
                  Page {currentPage} of {totalPages}
                </span>

                {currentPage < totalPages ? (

                  <Link
                    href={pageLink(currentPage + 1)}
                    className="inline-flex items-center gap-1 border border-slate-700 rounded-lg px-3 py-2 text-[12px] text-slate-300"
                  >
                    Next
                    <ChevronRight size={16} />
                  </Link>

                ) : (

                  <span className="inline-flex items-center gap-1 border border-slate-800 rounded-lg px-3 py-2 text-[12px] text-slate-600">
                    Next
                    <ChevronRight size={16} />
                  </span>

                )}

              </div>

            </div>

          )}

        </section>

        {/* INFORMATION */}

        <div className="flex items-start gap-3 bg-[#101a2c] border border-slate-800 rounded-xl p-5 mt-6">

          <Clock
            size={19}
            className="text-[#d5ad65] shrink-0 mt-1"
          />

          <div>

            <h3 className="text-[13px] font-semibold">
              Prepare before sending
            </h3>

            <p className="text-[12px] text-slate-500 leading-relaxed mt-2">
              Review your newsletter, send a test email
              and verify your audience before queuing
              a campaign. Accepted emails are not
              necessarily delivered to the inbox.
            </p>

          </div>

        </div>

        <footer className="flex flex-wrap justify-between gap-3 py-7 text-[11px] text-slate-500">
          <span>Kloptic Newsletter Workspace</span>
          <span>Stay curious. Stay informed.</span>
        </footer>

      </div>
    </main>
  );
}