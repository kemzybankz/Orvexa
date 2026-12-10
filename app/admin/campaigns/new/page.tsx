import { redirect } from "next/navigation";

import { createClient } from "../../../../lib/supabase/server";

import { getSiteSettings } from "../../../../lib/settings";

import CampaignComposer from "../../../../components/admin/CampaignComposer";

export default async function NewCampaignPage() {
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

  // GET ACTIVE SUBSCRIBERS AND SETTINGS

  const [subscriberResult, settings] =
    await Promise.all([

      supabase
        .from("newsletter_subscribers")
        .select("id", {
          count: "exact",
          head: true,
        })
        .eq("status", "active"),

      getSiteSettings(supabase),

    ]);

  if (subscriberResult.error) {
    throw new Error(
      "Unable to retrieve campaign audience."
    );
  }

  return (
    <CampaignComposer
      activeSubscribers={
        subscriberResult.count || 0
      }
      siteName={settings.site_name || "Kloptic"}
    />
  );
}