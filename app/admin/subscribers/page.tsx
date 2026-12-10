import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import {
  Users,
  UserCheck,
  UserMinus,
  Clock,
  Search,
  Download,
  Mail,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { createClient } from "../../../lib/supabase/server";
import UnsubscribeButton from "../../../components/admin/UnsubscribeButton";

// PAGE PROPS

type Props = {
  searchParams: Promise<{
    search?: string;
    status?: string;
    page?: string;
  }>;
};

// VERIFY ADMINISTRATOR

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

// ADMIN UNSUBSCRIBE ACTION

async function unsubscribeSubscriber(
  formData: FormData
) {
  "use server";

  const supabase = await requireAdmin();

  const id = String(formData.get("id") || "");

  // VALIDATE SUBSCRIBER ID

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  ) {
    return;
  }

  const now = new Date().toISOString();

  const { error } = await supabase
    .from("newsletter_subscribers")
    .update({
      status: "unsubscribed",
      unsubscribed_at: now,
      updated_at: now,
      confirmation_token_hash: null,
      confirmation_expires_at: null,
    })
    .eq("id", id)
    .in("status", ["active", "pending"]);

  if (error) {
    console.error(
      "Unable to unsubscribe subscriber:",
      error.message
    );

    throw new Error("Unable to update subscriber.");
  }

  revalidatePath("/admin/subscribers");
}

// SUBSCRIBER STATUS STYLES

function getStatusStyle(status: string) {
  switch (status) {
    case "active":
      return "bg-green-500/10 text-green-400 border-green-500/20";

    case "pending":
      return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";

    case "unsubscribed":
      return "bg-red-500/10 text-red-400 border-red-500/20";

    default:
      return "bg-slate-500/10 text-slate-400 border-slate-700";
  }
}

// FORMAT DATE

function formatDate(date: string | null) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// MAIN SUBSCRIBERS PAGE

export default async function SubscribersPage({
  searchParams,
}: Props) {
  const supabase = await requireAdmin();

  const params = await searchParams;

  // SEARCH PARAMETERS

  const search =
    typeof params.search === "string"
      ? params.search.trim().slice(0, 254)
      : "";

  const allowedStatuses = [
    "active",
    "pending",
    "unsubscribed",
  ];

  const status =
    typeof params.status === "string" &&
    allowedStatuses.includes(params.status)
      ? params.status
      : "";

  const requestedPage = Math.max(
    1,
    Number.parseInt(
      typeof params.page === "string"
        ? params.page
        : "1",
      10
    ) || 1
  );

  const pageSize = 15;

  // REUSABLE FILTERED DATABASE QUERY

  function getFilteredQuery() {
    let query = supabase
      .from("newsletter_subscribers")
      .select(
        "id, email, status, source, subscribed_at, confirmed_at, unsubscribed_at",
        {
          count: "exact",
        }
      );

    // SEARCH BY EMAIL ADDRESS

    if (search) {
      const escapedSearch = search.replace(
        /[\\%_]/g,
        "\\$&"
      );

      query = query.ilike(
        "email",
        `%${escapedSearch}%`
      );
    }

    // FILTER BY SUBSCRIPTION STATUS

    if (status) {
      query = query.eq("status", status);
    }

    return query;
  }

  // FETCH SUBSCRIBER STATISTICS

  const [
    totalResult,
    activeResult,
    pendingResult,
    unsubscribedResult,
    filteredResult,
  ] = await Promise.all([

    supabase
      .from("newsletter_subscribers")
      .select("id", {
        count: "exact",
        head: true,
      }),

    supabase
      .from("newsletter_subscribers")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("status", "active"),

    supabase
      .from("newsletter_subscribers")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("status", "pending"),

    supabase
      .from("newsletter_subscribers")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("status", "unsubscribed"),

    getFilteredQuery().range(0, 0),

  ]);

  const total = totalResult.count || 0;

  const active = activeResult.count || 0;

  const pending = pendingResult.count || 0;

  const unsubscribed =
    unsubscribedResult.count || 0;

  const filteredCount =
    filteredResult.count || 0;

  // PAGINATION

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCount / pageSize)
  );

  const currentPage = Math.min(
    requestedPage,
    totalPages
  );

  const from = (currentPage - 1) * pageSize;

  const to = from + pageSize - 1;

  // FETCH CURRENT PAGE OF SUBSCRIBERS

  const { data, error } =
    await getFilteredQuery()
      .order("subscribed_at", {
        ascending: false,
      })
      .order("id", {
        ascending: false,
      })
      .range(from, to);

  const subscribers = data || [];

  // DATABASE ERROR HANDLING

  const databaseError =
    error ||
    totalResult.error ||
    activeResult.error ||
    pendingResult.error ||
    unsubscribedResult.error ||
    filteredResult.error;

  if (databaseError) {
    console.error(
      "Unable to retrieve subscriber data:",
      databaseError.message
    );
  }

  // STATISTICS CARDS

  const stats = [
    {
      label: "Total subscribers",
      value: total,
      icon: Users,
      color: "text-[#d5ad65]",
      background: "bg-[#d5ad65]/10",
      description: "All registered subscribers",
    },
    {
      label: "Active subscribers",
      value: active,
      icon: UserCheck,
      color: "text-green-400",
      background: "bg-green-500/10",
      description: "Confirmed email addresses",
    },
    {
      label: "Pending confirmation",
      value: pending,
      icon: Clock,
      color: "text-yellow-400",
      background: "bg-yellow-500/10",
      description: "Awaiting email verification",
    },
    {
      label: "Unsubscribed",
      value: unsubscribed,
      icon: UserMinus,
      color: "text-red-400",
      background: "bg-red-500/10",
      description: "Opted out of newsletters",
    },
  ];

  // GENERATE PAGINATION LINKS

  function pageLink(page: number) {
    const query = new URLSearchParams();

    if (search) {
      query.set("search", search);
    }

    if (status) {
      query.set("status", status);
    }

    query.set("page", String(page));

    return `/admin/subscribers?${query.toString()}`;
  }

  // REUSABLE INPUT STYLES

  const inputStyle =
    "bg-[#0b1322] border border-slate-700 rounded-lg px-[14px] py-[11px] text-[13px] text-white outline-none focus:border-[#d5ad65] transition";

  return (
    <main className="min-h-screen text-white">

      <div className="max-w-[1450px] mx-auto px-[16px] md:px-[30px] py-[28px]">

        {/* PAGE HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-[20px] mb-[30px]">

          <div>

            <div className="flex items-center gap-[8px] mb-[8px]">

              <span className="w-[7px] h-[7px] rounded-full bg-[#d5ad65]" />

              <span className="text-[10px] text-[#d5ad65] tracking-[2px] uppercase font-semibold">
                Audience management
              </span>

            </div>

            <h1 className="text-[28px] md:text-[32px] font-bold tracking-tight">
              Newsletter subscribers
            </h1>

            <p className="text-[13px] text-slate-400 mt-[7px]">
              Manage and grow your publication&apos;s audience.
            </p>

          </div>

          {/* HEADER ACTIONS */}

          <div className="flex flex-wrap gap-[10px]">

            <Link
              href="/admin/subscribers"
              className="flex items-center gap-[8px] border border-slate-700 rounded-lg px-[15px] py-[11px] text-[13px] text-slate-300 hover:border-[#d5ad65] transition"
            >

              <RefreshCw size={15} />

              Reset filters

            </Link>

            <a
              href="/api/admin/subscribers/export"
              className="flex items-center gap-[8px] bg-[#d5ad65] text-[#080f1e] hover:bg-[#e5bf7b] font-bold rounded-lg px-[16px] py-[11px] text-[13px] transition"
            >

              <Download size={16} />

              Export CSV

            </a>

          </div>

        </div>

        {/* DATABASE ERROR MESSAGE */}

        {databaseError && (

          <div
            role="alert"
            className="flex items-center gap-[12px] bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-[16px] mb-[24px] text-[13px]"
          >

            <AlertCircle
              size={19}
              className="shrink-0"
            />

            Unable to retrieve some subscriber data.
            Please try again.

          </div>

        )}

        {/* STATISTICS CARDS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-[18px] mb-[26px]">

          {stats.map((item) => {

            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="bg-[#101a2c] border border-slate-800 rounded-xl p-[22px]"
              >

                <div
                  className={`w-[43px] h-[43px] flex items-center justify-center rounded-lg mb-[18px] ${item.background} ${item.color}`}
                >

                  <Icon size={21} />

                </div>

                <p className="text-[12px] text-slate-400">

                  {item.label}

                </p>

                <h2
                  className={`text-[30px] font-bold mt-[8px] ${item.color}`}
                >

                  {databaseError
                    ? "—"
                    : item.value.toLocaleString("en-GB")}

                </h2>

                <p className="text-[11px] text-slate-500 mt-[7px]">

                  {item.description}

                </p>

              </div>
            );
          })}

        </div>

        {/* AUDIENCE OVERVIEW */}

        <section className="bg-[#101a2c] border border-slate-800 rounded-xl p-[24px] mb-[26px]">

          <div className="flex flex-wrap items-center justify-between gap-[15px]">

            <div>

              <h2 className="text-[15px] font-semibold">
                Audience overview
              </h2>

              <p className="text-[12px] text-slate-500 mt-[7px]">
                Current subscription status distribution.
              </p>

            </div>

            {!databaseError && (

              <div className="text-right">

                <p className="text-[11px] text-slate-500">
                  Active subscriber rate
                </p>

                <p className="text-[22px] font-bold text-green-400 mt-[4px]">

                  {total
                    ? ((active / total) * 100).toFixed(1)
                    : "0.0"}%

                </p>

              </div>

            )}

          </div>

          {/* DISTRIBUTION BAR */}

          <div className="h-[12px] flex overflow-hidden bg-slate-800 rounded-full mt-[25px]">

            <div
              className="bg-green-500 transition-all"
              style={{
                width: `${
                  !databaseError && total
                    ? (active / total) * 100
                    : 0
                }%`,
              }}
            />

            <div
              className="bg-yellow-500 transition-all"
              style={{
                width: `${
                  !databaseError && total
                    ? (pending / total) * 100
                    : 0
                }%`,
              }}
            />

            <div
              className="bg-red-500 transition-all"
              style={{
                width: `${
                  !databaseError && total
                    ? (unsubscribed / total) * 100
                    : 0
                }%`,
              }}
            />

          </div>

          {/* DISTRIBUTION LEGEND */}

          <div className="flex flex-wrap gap-[22px] mt-[18px] text-[12px] text-slate-400">

            <span className="flex items-center gap-[7px]">

              <span className="w-[8px] h-[8px] rounded-full bg-green-500" />

              Active:{" "}
              {databaseError ? "—" : active}

            </span>

            <span className="flex items-center gap-[7px]">

              <span className="w-[8px] h-[8px] rounded-full bg-yellow-500" />

              Pending:{" "}
              {databaseError ? "—" : pending}

            </span>

            <span className="flex items-center gap-[7px]">

              <span className="w-[8px] h-[8px] rounded-full bg-red-500" />

              Unsubscribed:{" "}
              {databaseError ? "—" : unsubscribed}

            </span>

          </div>

        </section>

        {/* SUBSCRIBER DIRECTORY */}

        <section className="bg-[#101a2c] border border-slate-800 rounded-xl overflow-hidden">

          <div className="p-[22px] border-b border-slate-800">

            <h2 className="text-[16px] font-semibold">
              Subscriber directory
            </h2>

            <p className="text-[12px] text-slate-500 mt-[6px]">

              {databaseError
                ? "Subscriber count unavailable"
                : `${filteredCount} matching subscribers`}

            </p>

            {/* SEARCH AND FILTERS */}

            <form
              action="/admin/subscribers"
              method="GET"
              className="flex flex-wrap gap-[12px] mt-[22px]"
            >

              {/* EMAIL SEARCH */}

              <div className="relative flex-1 min-w-[200px]">

                <Search
                  size={17}
                  className="absolute left-[13px] top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type="search"
                  name="search"
                  defaultValue={search}
                  placeholder="Search email address..."
                  aria-label="Search subscribers"
                  maxLength={254}
                  className={`${inputStyle} w-full pl-[40px]`}
                />

              </div>

              {/* STATUS FILTER */}

              <select
                name="status"
                defaultValue={status}
                aria-label="Subscription status"
                className={inputStyle}
              >

                <option value="">
                  All statuses
                </option>

                <option value="active">
                  Active
                </option>

                <option value="pending">
                  Pending
                </option>

                <option value="unsubscribed">
                  Unsubscribed
                </option>

              </select>

              <button
                type="submit"
                className="bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] font-semibold rounded-lg px-[20px] py-[11px] text-[13px] transition"
              >
                Apply filters
              </button>

              {(search || status) && (

                <Link
                  href="/admin/subscribers"
                  className="flex items-center px-[12px] text-[13px] text-slate-400 hover:text-white transition"
                >
                  Clear
                </Link>

              )}

            </form>

          </div>

          {/* SUBSCRIBER TABLE */}

          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px] text-left">

              {/* TABLE HEADER */}

              <thead className="bg-[#0b1322]">

                <tr className="text-[11px] text-slate-500 uppercase tracking-wider">

                  <th className="px-[22px] py-[16px]">
                    Email address
                  </th>

                  <th className="px-[18px] py-[16px]">
                    Status
                  </th>

                  <th className="px-[18px] py-[16px]">
                    Source
                  </th>

                  <th className="px-[18px] py-[16px]">
                    Subscribed
                  </th>

                  <th className="px-[18px] py-[16px]">
                    Confirmed
                  </th>

                  <th className="px-[18px] py-[16px]">
                    Actions
                  </th>

                </tr>

              </thead>

              {/* TABLE BODY */}

              <tbody>

                {subscribers.map((subscriber) => (

                  <tr
                    key={subscriber.id}
                    className="border-b border-slate-800 hover:bg-[#152136] transition"
                  >

                    {/* EMAIL ADDRESS */}

                    <td className="px-[22px] py-[20px]">

                      <div className="flex items-center gap-[12px]">

                        <div className="w-[36px] h-[36px] rounded-full bg-[#d5ad65]/10 flex items-center justify-center text-[#d5ad65] shrink-0">

                          <Mail size={16} />

                        </div>

                        <span className="text-[13px] font-medium break-all">

                          {subscriber.email}

                        </span>

                      </div>

                    </td>

                    {/* SUBSCRIPTION STATUS */}

                    <td className="px-[18px] py-[20px]">

                      <span
                        className={`inline-flex items-center rounded-full border px-[10px] py-[5px] text-[10px] font-medium capitalize ${getStatusStyle(
                          subscriber.status
                        )}`}
                      >

                        {subscriber.status}

                      </span>

                    </td>

                    {/* SUBSCRIPTION SOURCE */}

                    <td className="px-[18px] py-[20px] text-[12px] text-slate-400 capitalize">

                      {subscriber.source}

                    </td>

                    {/* SUBSCRIPTION DATE */}

                    <td className="px-[18px] py-[20px] text-[12px] text-slate-400">

                      {formatDate(
                        subscriber.subscribed_at
                      )}

                    </td>

                    {/* CONFIRMATION DATE */}

                    <td className="px-[18px] py-[20px] text-[12px] text-slate-400">

                      {formatDate(
                        subscriber.confirmed_at
                      )}

                    </td>

                    {/* SUBSCRIBER ACTIONS */}

                    <td className="px-[18px] py-[20px]">

                      {subscriber.status !==
                      "unsubscribed" ? (

                        <form
                          action={unsubscribeSubscriber}
                        >

                          <input
                            type="hidden"
                            name="id"
                            value={subscriber.id}
                          />

                          {/* UNSUBSCRIBE CONFIRMATION DIALOG */}

                          <UnsubscribeButton
                            email={subscriber.email}
                          />

                        </form>

                      ) : (

                        <div className="flex flex-col gap-[5px]">

                          <span className="text-[11px] text-slate-500">

                            Unsubscribed

                          </span>

                          <span className="text-[10px] text-slate-600">

                            {formatDate(
                              subscriber.unsubscribed_at
                            )}

                          </span>

                        </div>

                      )}

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

          {/* EMPTY STATE */}

          {!databaseError &&
            subscribers.length === 0 && (

              <div className="flex flex-col items-center text-center px-[25px] py-[65px]">

                <div className="w-[65px] h-[65px] rounded-full bg-[#d5ad65]/10 flex items-center justify-center text-[#d5ad65] mb-[20px]">

                  <Users size={28} />

                </div>

                <h3 className="text-[18px] font-semibold">

                  No subscribers found

                </h3>

                <p className="text-[13px] text-slate-500 mt-[10px]">

                  {search || status
                    ? "Try adjusting your search or filters."
                    : "New newsletter subscribers will appear here."}

                </p>

                {(search || status) && (

                  <Link
                    href="/admin/subscribers"
                    className="text-[12px] text-[#d5ad65] hover:underline mt-[20px]"
                  >
                    Clear all filters
                  </Link>

                )}

              </div>

            )}

          {/* PAGINATION */}

          {!databaseError &&
            filteredCount > 0 && (

              <div className="flex flex-wrap items-center justify-between gap-[15px] p-[22px]">

                <p className="text-[12px] text-slate-500">

                  Showing {from + 1}–

                  {Math.min(
                    to + 1,
                    filteredCount
                  )}

                  {" "}of{" "}

                  {filteredCount.toLocaleString(
                    "en-GB"
                  )}

                  {" "}subscribers

                </p>

                <div className="flex items-center gap-[12px]">

                  {/* PREVIOUS PAGE */}

                  {currentPage > 1 ? (

                    <Link
                      href={pageLink(
                        currentPage - 1
                      )}
                      className="flex items-center gap-[5px] border border-slate-700 rounded-lg px-[12px] py-[8px] text-[12px] text-slate-300 hover:border-[#d5ad65] transition"
                    >

                      <ChevronLeft size={16} />

                      Previous

                    </Link>

                  ) : (

                    <span className="flex items-center gap-[5px] border border-slate-800 rounded-lg px-[12px] py-[8px] text-[12px] text-slate-600 cursor-not-allowed">

                      <ChevronLeft size={16} />

                      Previous

                    </span>

                  )}

                  {/* CURRENT PAGE */}

                  <span className="text-[12px] text-slate-400">

                    Page {currentPage} of {totalPages}

                  </span>

                  {/* NEXT PAGE */}

                  {currentPage < totalPages ? (

                    <Link
                      href={pageLink(
                        currentPage + 1
                      )}
                      className="flex items-center gap-[5px] border border-slate-700 rounded-lg px-[12px] py-[8px] text-[12px] text-slate-300 hover:border-[#d5ad65] transition"
                    >

                      Next

                      <ChevronRight size={16} />

                    </Link>

                  ) : (

                    <span className="flex items-center gap-[5px] border border-slate-800 rounded-lg px-[12px] py-[8px] text-[12px] text-slate-600 cursor-not-allowed">

                      Next

                      <ChevronRight size={16} />

                    </span>

                  )}

                </div>

              </div>

            )}

        </section>

        {/* EXPORT INFORMATION */}

        <div className="flex items-start gap-[12px] bg-[#101a2c] border border-slate-800 rounded-xl p-[18px] mt-[24px]">

          <Download
            size={18}
            className="text-[#d5ad65] shrink-0 mt-[2px]"
          />

          <div>

            <h3 className="text-[13px] font-semibold">
              Subscriber export
            </h3>

            <p className="text-[12px] text-slate-500 leading-relaxed mt-[6px]">

              CSV exports include all active, confirmed
              subscribers. Pending and unsubscribed
              readers are excluded. Always check current
              subscription preferences before sending
              newsletter campaigns.

            </p>

          </div>

        </div>

        {/* WORKSPACE FOOTER */}

        <footer className="flex flex-wrap justify-between gap-[10px] py-[30px] text-[11px] text-slate-500">

          <span>
            Kloptic Audience Management
          </span>

          <span>
            Grow your community.
          </span>

        </footer>

      </div>

    </main>
  );
}