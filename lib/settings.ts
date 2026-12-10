import type { SupabaseClient } from "@supabase/supabase-js";

export type SiteSettings = {
  id: number;
  site_name: string;
  tagline: string;
  site_description: string;
  contact_email: string;

  logo_url: string;
  favicon_url: string;

  facebook_url: string;
  instagram_url: string;
  twitter_url: string;
  linkedin_url: string;
  youtube_url: string;
  tiktok_url: string;

  default_author: string;

  meta_title: string;
  meta_description: string;

  adsense_publisher_id: string;
  ads_enabled: boolean;

  newsletter_enabled: boolean;
  articles_per_page: number;
};

export const defaultSettings: SiteSettings = {
  id: 1,

  site_name: "Kloptic",

  tagline: "Know more. See further.",

  site_description:
    "Ideas, insights and discoveries for a changing world.",

  contact_email: "",

  logo_url: "https://orvexa-umber.vercel.app/brand/kloptic-logo.webp",
  favicon_url: "https://orvexa-umber.vercel.app/brand/kloptic-icon.png",

  facebook_url: "",
  instagram_url: "",
  twitter_url: "",
  linkedin_url: "",
  youtube_url: "",
  tiktok_url: "",

  default_author: "Kloptic Editorial",

  meta_title:
    "Kloptic - Know more. See further.",

  meta_description:
    "Discover insights, technology, ideas and opportunities shaping the world around us.",

  adsense_publisher_id: "",

  ads_enabled: false,

  newsletter_enabled: true,

  articles_per_page: 10,
};

export async function getSiteSettings(
  supabase: SupabaseClient
): Promise<SiteSettings> {

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  const settings = { ...defaultSettings };

  for (const key of Object.keys(defaultSettings)) {
    if (data[key] !== null && data[key] !== undefined) {
      Object.assign(settings, {
        [key]: data[key],
      });
    }
  }

  return settings;
}