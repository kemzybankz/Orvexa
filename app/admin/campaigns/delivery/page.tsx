import PauseNewsletterAutomation from "../../../../components/admin/PauseNewsletterAutomation";
import RecoverDeliveries from "../../../../components/admin/RecoverDeliveries";
import ProcessDelivery from "../../../../components/admin/ProcessDelivery";
import Link from "next/link";
import { redirect, notFound } from "next/navigation";

import {
  ArrowLeft,
  Users,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
  UserMinus,
  Mail,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

import { createClient } from "../../../../lib/supabase/server";

type Props = {
  searchParams: Promise<{
    id?: string;
    status?: string;
    page?: string;
  }>;
};

const statuses = [
  "queued",
  "sending",
  "sent",
  "delivered",
  "failed",
  "bounced",
  "skipped",
  "complained",
] as const;

type DeliveryStatus = (typeof statuses)[number];

function formatDate(value: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function statusStyle(status: string) {
  switch (status) {
    case "sent":
    case "delivered":
      return "bg-green-500/10 text-green-400 border-green-500/20";

    case "queued":
      return "bg-purple-500/10 text-purple-400 border-purple-500/20";

    case "sending":
      return "bg-blue-500/10 text-blue-400 border-blue-500/20";

    case "failed":
    case "complained":
    case "bounced":
      return "bg-red-500/10 text-red-400 border-red-500/20";

    default:
      return "bg-slate-500/10 text-slate-400 border-slate-700";
  }
}

export default async function DeliveryPage({
  searchParams,
}: Props) {
  const supabase = await createClient();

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

  const id = params.id;

  if (
    typeof id !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  ) {
    notFound();
  }

  const status =
    typeof params.status === "string" &&
    statuses.includes(params.status as DeliveryStatus)
      ? params.status
      : "";

  const requestedPage = Math.max(
    1,
    Number.parseInt(params.page || "1", 10) || 1
  );

  const pageSize = 15;

  // RETRIEVE CAMPAIGN

  const {
    data: campaign,
    error: campaignError,
  } = await supabase
    .from("newsletter_campaigns")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (campaignError) {
    throw new Error("Unable to retrieve campaign.");
  }

  if (!campaign) {
    notFound();
  }

  if (campaign.status === "draft") {
    redirect(`/admin/campaigns/edit?id=${id}`);
  }

  // RETRIEVE DELIVERY COUNTS

  const results = await Promise.all(
    statuses.map(async (item) => {
      const result = await supabase
        .from("newsletter_deliveries")
        .select("id", {
          count: "exact",
          head: true,
        })
        .eq("campaign_id", id)
        .eq("status", item);

      return {
        status: item,
        count: result.count || 0,
        error: result.error,
      };
    })
  );

  const counts = Object.fromEntries(
    results.map((item) => [
      item.status,
      item.count,
    ])
  );

  const countError = results.some(
    (item) => item.error
  );

  const total = Object.values(counts).reduce(
    (sum, value) => sum + value,
    0
  );

  const completed =
    counts.sent +
    counts.delivered +
    counts.failed +
    counts.bounced +
    counts.skipped + counts.complained;

  const progress = total
    ? Math.round((completed / total) * 100)
    : 0;

  // DELIVERY TABLE QUERY

  function getDeliveryQuery() {
    let query = supabase
      .from("newsletter_deliveries")
      .select(
        "id, email, status, attempts, sent_at, delivered_at, error_message",
        { count: "exact" }
      )
      .eq("campaign_id", id);

    if (status) {
      query = query.eq("status", status);
    }

    return query;
  }

  const filteredCountResult =
    await getDeliveryQuery().range(0, 0);

  const filteredCount =
    filteredCountResult.count || 0;

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCount / pageSize)
  );

  const currentPage = Math.min(
    requestedPage,
    totalPages
  );

  const from = (currentPage - 1) * pageSize;

  const { data, error } =
    await getDeliveryQuery()
      .order("created_at", {
        ascending: false,
      })
      .order("id", {
        ascending: false,
      })
      .range(from, from + pageSize - 1);

  const deliveries = data || [];

  const databaseError =
    countError ||
    filteredCountResult.error ||
    error;

  const stats = [
    {
      label: "Total recipients",
      value: total,
      icon: Users,
      color: "text-[#d5ad65]",
    },
    {
      label: "Queued",
      value: counts.queued,
      icon: Clock,
      color: "text-purple-400",
    },
    {
      label: "Processing",
      value: counts.sending,
      icon: RefreshCw,
      color: "text-blue-400",
    },
    {
      label: "Provider accepted",
      value:
        counts.sent +
        counts.delivered +
        counts.bounced,
      icon: Send,
      color: "text-cyan-400",
    },
    {
      label: "Delivered",
      value: counts.delivered,
      icon: CheckCircle2,
      color: "text-green-400",
    },
    {
      label: "Failed",
      value: counts.failed,
      icon: AlertCircle,
      color: "text-red-400",
    },
    {
      label: "Bounced",
      value: counts.bounced,
      icon: Mail,
      color: "text-orange-400",
    },
    {
      label: "Skipped",
      value: counts.skipped,
      icon: UserMinus,
      color: "text-slate-400",
    },
  ];

  function pageLink(page: number) {
    const query = new URLSearchParams({
      id: campaign.id,
      page: String(page),
    });

    if (status) {
      query.set("status", status);
    }

    return `/admin/campaigns/delivery?${query}`;
  }

  return (
    <main className="min-h-screen text-white">

      <div className="max-w-[1450px] mx-auto px-[16px] md:px-[30px] py-[28px]">

        {/* BACK NAVIGATION */}

        <Link
          href="/admin/campaigns"
          className="inline-flex items-center gap-2 text-[12px] text-slate-400 hover:text-[#d5ad65] mb-6"
        >
          <ArrowLeft size={16} />
          Back to campaigns
        </Link>

        {/* PAGE HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-5 mb-7">

          <div>

            <p className="text-[10px] tracking-[2px] uppercase font-semibold text-[#d5ad65] mb-2">
              Newsletter delivery
            </p>

            <h1 className="text-[30px] font-bold">
              Campaign performance
            </h1>

            <p className="text-[14px] text-slate-400 mt-2">
              {campaign.title}
            </p>

          </div>

          <span
            className={`border rounded-lg px-4 py-2 text-[12px] capitalize ${statusStyle(campaign.status)}`}
          >
            {campaign.status}
          </span>

        </div>

        {databaseError && (
          <div
            role="alert"
            className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-lg mb-6 text-sm"
          >
            Some delivery data could not be retrieved.
          </div>
        )}

        {/* CAMPAIGN INFORMATION */}

        <section className="bg-[#101a2c] border border-slate-800 rounded-xl p-6 mb-6">

          <p className="text-[11px] text-slate-500">
            Email subject
          </p>

          <h2 className="text-[18px] font-semibold mt-2 break-words">
            {campaign.subject}
          </h2>

          <p className="text-[12px] text-slate-500 mt-3">
            Created: {formatDate(campaign.created_at)}
          </p>

        </section>

        {/* STATISTICS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">

          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="bg-[#101a2c] border border-slate-800 rounded-xl p-5"
              >

                <div
                  className={`w-11 h-11 rounded-lg bg-[#080f1e] flex items-center justify-center mb-4 ${item.color}`}
                >
                  <Icon size={21} />
                </div>

                <p className="text-[12px] text-slate-400">
                  {item.label}
                </p>

                <p
                  className={`text-[30px] font-bold mt-2 ${item.color}`}
                >
                  {databaseError
                    ? "—"
                    : item.value.toLocaleString("en-GB")}
                </p>

              </div>
            );
          })}

        </div>

        {/* PROCESSING PROGRESS */}

        <section className="bg-[#101a2c] border border-slate-800 rounded-xl p-6 mb-6">

          <div className="flex items-center justify-between gap-4">

            <div>

              <h2 className="text-[16px] font-semibold">
                Processing progress
              </h2>

              <p className="text-[12px] text-slate-500 mt-2">
                Completed recipient processing
              </p>

            </div>

            <span className="text-[26px] font-bold text-[#d5ad65]">
              {databaseError ? "—" : `${progress}%`}
            </span>

          </div>

          <div
            role="progressbar"
            aria-label="Campaign processing progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={databaseError ? 0 : progress}
            className="h-3 bg-slate-800 rounded-full overflow-hidden mt-6"
          >

            <div
              className="h-full bg-[#d5ad65] rounded-full transition-all"
              style={{
                width: `${databaseError ? 0 : progress}%`,
              }}
            />

          </div>

          <p className="text-[12px] text-slate-400 mt-4">
            {databaseError
              ? "Progress unavailable"
              : `${completed} of ${total} recipient records processed`}
          </p>

        </section>

        {/* SENDING CONFIGURATION */}

        <div className="flex items-start gap-3 bg-[#101a2c] border border-slate-800 rounded-xl p-5 mb-6">

          <ShieldCheck
            size={22}
            className="text-[#d5ad65] shrink-0"
          />

          <div>

            <h3 className="text-[14px] font-semibold">
              Delivery safeguards
            </h3>

            <p className="text-[12px] text-slate-400 leading-relaxed mt-2">
              {process.env.NEWSLETTER_SENDING_ENABLED === "true"
                ? "Delivery processing is enabled in server configuration."
                : "Bulk email sending is currently disabled in server configuration."}
            </p>

            <p className="text-[11px] text-slate-500 mt-2">
              Provider acceptance does not guarantee inbox delivery.
            </p>

          </div>

        </div>

        {!databaseError && (
          <>
          <div className="text-xs text-slate-400">
            {campaign.delivery_not_before ? `Scheduled: ${new Date(campaign.delivery_not_before).toLocaleString("en-GB",{timeZone:"Africa/Lagos"})} WAT` : "Manual delivery"}
            {campaign.auto_delivery && <PauseNewsletterAutomation campaignId={campaign.id} />}
          </div>
          <ProcessDelivery
            campaignId={campaign.id}
            queuedCount={counts.queued}
            campaignStatus={campaign.status}
            sendingEnabled={
              process.env.NEWSLETTER_SENDING_ENABLED === "true"
            }
          />
          </>
        )}

        <RecoverDeliveries campaignId={campaign.id} />

        {/* DELIVERY DIRECTORY */}

        <section className="bg-[#101a2c] border border-slate-800 rounded-xl overflow-hidden">

          <div className="p-6 border-b border-slate-800">

            <h2 className="text-[16px] font-semibold">
              Recipient delivery records
            </h2>

            <p className="text-[12px] text-slate-500 mt-2">
              Monitor individual newsletter deliveries.
            </p>

            <form
              action="/admin/campaigns/delivery"
              method="GET"
              className="flex flex-wrap gap-3 mt-5"
            >

              <input
                type="hidden"
                name="id"
                value={id}
              />

              <select
                name="status"
                aria-label="Delivery status"
                defaultValue={status}
                className="bg-[#080f1e] border border-slate-700 rounded-lg px-4 py-3 text-[13px] capitalize"
              >

                <option value="">
                  All statuses
                </option>

                {statuses.map((item) => (
                  <option
                    key={item}
                    value={item}
                  >
                    {item}
                  </option>
                ))}

              </select>

              <button
                type="submit"
                className="bg-[#d5ad65] text-[#080f1e] font-semibold px-5 py-3 rounded-lg text-[13px]"
              >
                Apply filter
              </button>

            </form>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px] text-left">

              <thead className="bg-[#080f1e]">

                <tr className="text-[11px] text-slate-500 uppercase">

                  <th className="p-5">
                    Recipient
                  </th>

                  <th className="p-5">
                    Status
                  </th>

                  <th className="p-5">
                    Attempts
                  </th>

                  <th className="p-5">
                    Sent at
                  </th>

                  <th className="p-5">
                    Delivered at
                  </th>

                  <th className="p-5">
                    Details
                  </th>

                </tr>

              </thead>

              <tbody>

                {deliveries.map((delivery) => (

                  <tr
                    key={delivery.id}
                    className="border-b border-slate-800 hover:bg-[#152136]"
                  >

                    <td className="p-5 text-[13px]">

                      <div className="flex items-center gap-3">

                        <Mail
                          size={17}
                          className="text-[#d5ad65] shrink-0"
                        />

                        <span className="break-all">
                          {delivery.email}
                        </span>

                      </div>

                    </td>

                    <td className="p-5">

                      <span
                        className={`border rounded-full px-3 py-1 text-[11px] capitalize ${statusStyle(delivery.status)}`}
                      >
                        {delivery.status}
                      </span>

                    </td>

                    <td className="p-5 text-[12px] text-slate-400">
                      {delivery.attempts}
                    </td>

                    <td className="p-5 text-[12px] text-slate-400">
                      {formatDate(delivery.sent_at)}
                    </td>

                    <td className="p-5 text-[12px] text-slate-400">
                      {formatDate(delivery.delivered_at)}
                    </td>

                    <td className="p-5 text-[11px] text-slate-500">
                      {delivery.error_message || "—"}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

          {!databaseError &&
            deliveries.length === 0 && (

              <div className="text-center py-16">

                <Mail
                  size={35}
                  className="mx-auto text-[#d5ad65] mb-4"
                />

                <h3 className="font-semibold">
                  No delivery records found
                </h3>

                <p className="text-[12px] text-slate-500 mt-3">
                  Try selecting another delivery status.
                </p>

              </div>

            )}

          {/* PAGINATION */}

          {!databaseError && filteredCount > 0 && (

            <div className="flex flex-wrap items-center justify-between gap-4 p-5">

              <p className="text-[12px] text-slate-500">
                {filteredCount} matching delivery records
              </p>

              <div className="flex items-center gap-4">

                {currentPage > 1 && (

                  <Link
                    href={pageLink(currentPage - 1)}
                    className="flex items-center gap-1 text-[12px]"
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </Link>

                )}

                <span className="text-[12px] text-slate-400">
                  Page {currentPage} of {totalPages}
                </span>

                {currentPage < totalPages && (

                  <Link
                    href={pageLink(currentPage + 1)}
                    className="flex items-center gap-1 text-[12px]"
                  >
                    Next
                    <ChevronRight size={16} />
                  </Link>

                )}

              </div>

            </div>

          )}

        </section>

        <footer className="py-7 text-[11px] text-slate-500">
          Kloptic Newsletter Delivery Workspace
        </footer>

      </div>

    </main>
  );
}


