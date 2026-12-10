import { redirect, notFound } from "next/navigation";

import { createClient } from "../../../../lib/supabase/server";

import { getSiteSettings } from "../../../../lib/settings";

import CampaignComposer from "../../../../components/admin/CampaignComposer";

type Props = {
  searchParams: Promise<{
    id?: string;
  }>;
};

export default async function EditCampaignPage({
  searchParams,
}: Props) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // VERIFY ADMIN ACCESS

  if (
    !user ||
    user.id !== process.env.NEXT_PUBLIC_ADMIN_UID
  ) {
    redirect("/admin/login");
  }

  const params = await searchParams;

  const id = params.id;

  // VALIDATE CAMPAIGN ID

  if (
    typeof id !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  ) {
    notFound();
  }

  // FETCH CAMPAIGN, AUDIENCE AND SETTINGS

  const [
    campaignResult,
    subscriberResult,
    settings,
  ] = await Promise.all([

    supabase
      .from("newsletter_campaigns")
      .select(
        "id, title, subject, preview_text, content, status"
      )
      .eq("id", id)
      .maybeSingle(),

    supabase
      .from("newsletter_subscribers")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("status", "active"),

    getSiteSettings(supabase),

  ]);

  if (
    campaignResult.error ||
    subscriberResult.error
  ) {
    throw new Error(
      "Unable to retrieve campaign information."
    );
  }

  if (!campaignResult.data) {
    notFound();
  }

  // ONLY DRAFTS CAN BE EDITED

  if (campaignResult.data.status !== "draft") {
    redirect("/admin/campaigns");
  }

  return (
    <CampaignComposer
      key={campaignResult.data.id}
      campaign={campaignResult.data}
      activeSubscribers={
        subscriberResult.count || 0
      }
      siteName={settings.site_name || "Kloptic"}
    />
  );
}