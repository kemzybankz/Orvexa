"use client";

import { useState, type FormEvent } from "react";

import {
  Globe,
  Palette,
  Share2,
  Search,
  Banknote,
  Settings2,
  Save,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
} from "lucide-react";

import { createClient } from "../../lib/supabase/client";
import type { SiteSettings } from "../../lib/settings";
import ImageUploader from "./ImageUploader";

type Props = {
  initialSettings: SiteSettings;
};

const inputStyle =
  "w-full bg-[#0b1322] border border-slate-700 rounded-lg px-[14px] py-[12px] text-[13px] text-white outline-none focus:border-[#d5ad65] transition placeholder:text-slate-600";

const labelStyle =
  "block text-[12px] font-medium text-slate-300 mb-[8px]";

export default function SettingsForm({
  initialSettings,
}: Props) {
  const [settings, setSettings] =
    useState<SiteSettings>(initialSettings);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // UPDATE INDIVIDUAL SETTINGS

  function updateSetting<K extends keyof SiteSettings>(
    key: K,
    value: SiteSettings[K]
  ) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSuccess("");
    setError("");
  }

  // VALIDATE WEBSITE URLS

  function isValidUrl(value: string) {
    if (!value.trim()) return true;

    try {
      const url = new URL(value);

      return (
        url.protocol === "https:" ||
        url.protocol === "http:"
      );
    } catch {
      return false;
    }
  }

  // SAVE SETTINGS

  async function saveSettings(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");

    function showError(message: string) {
      setError(message);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }

    if (
      !settings.site_name.trim() ||
      !settings.tagline.trim() ||
      !settings.default_author.trim()
    ) {
      showError(
        "Website name, tagline and default author are required."
      );

      return;
    }

    if (
      settings.contact_email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        settings.contact_email.trim()
      )
    ) {
      showError("Please enter a valid contact email.");
      return;
    }

    const urls = [
      settings.logo_url,
      settings.favicon_url,
      settings.facebook_url,
      settings.instagram_url,
      settings.twitter_url,
      settings.linkedin_url,
      settings.youtube_url,
      settings.tiktok_url,
    ];

    if (urls.some((url) => !isValidUrl(url))) {
      showError(
        "Please enter valid HTTP or HTTPS URLs."
      );

      return;
    }

    if (
      !Number.isInteger(settings.articles_per_page) ||
      settings.articles_per_page < 1 ||
      settings.articles_per_page > 50
    ) {
      showError(
        "Articles per page must be between 1 and 50."
      );

      return;
    }

    const publisherId =
      settings.adsense_publisher_id.trim();

    if (
      (settings.ads_enabled || publisherId) &&
      !/^ca-pub-\d{16}$/.test(publisherId)
    ) {
      showError(
        "Enter a valid AdSense publisher ID, such as ca-pub-1234567890123456."
      );

      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      // VERIFY ADMINISTRATOR

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (
        authError ||
        !user ||
        user.id !== process.env.NEXT_PUBLIC_ADMIN_UID
      ) {
        throw new Error("Unauthorized access.");
      }

      // SAVE WEBSITE CONFIGURATION

      const { error: updateError } = await supabase
        .from("site_settings")
        .update({
          site_name: settings.site_name.trim(),
          tagline: settings.tagline.trim(),
          site_description:
            settings.site_description.trim(),

          contact_email:
            settings.contact_email.trim(),

          logo_url: settings.logo_url.trim(),
          favicon_url: settings.favicon_url.trim(),

          facebook_url:
            settings.facebook_url.trim(),

          instagram_url:
            settings.instagram_url.trim(),

          twitter_url:
            settings.twitter_url.trim(),

          linkedin_url:
            settings.linkedin_url.trim(),

          youtube_url:
            settings.youtube_url.trim(),

          tiktok_url:
            settings.tiktok_url.trim(),

          default_author:
            settings.default_author.trim(),

          meta_title: settings.meta_title.trim(),

          meta_description:
            settings.meta_description.trim(),

          adsense_publisher_id: publisherId,

          ads_enabled: settings.ads_enabled,

          newsletter_enabled:
            settings.newsletter_enabled,

          articles_per_page:
            settings.articles_per_page,

          updated_at: new Date().toISOString(),
        })
        .eq("id", 1)
        .select("id")
        .single();

      if (updateError) {
        throw new Error(updateError.message);
      }

      setSuccess(
        "Website settings saved successfully."
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

    } catch (err) {
      showError(
        err instanceof Error
          ? err.message
          : "Unable to save website settings."
      );

    } finally {
      setLoading(false);
    }
  }

  // REUSABLE SECTION STYLES

  const panelStyle =
    "bg-[#101a2c] border border-slate-800 rounded-xl overflow-hidden group";

  const sectionHeader =
    "flex items-center justify-between gap-[16px] px-[22px] py-[20px] cursor-pointer list-none hover:bg-[#192438] transition [&::-webkit-details-marker]:hidden";

  const sectionBody =
    "border-t border-slate-800 p-[22px] flex flex-col gap-[22px]";

  // SOCIAL MEDIA FIELDS

  const socialFields = [
    {
      label: "Facebook",
      key: "facebook_url",
      placeholder: "https://facebook.com/kloptic",
    },
    {
      label: "Instagram",
      key: "instagram_url",
      placeholder: "https://instagram.com/kloptic",
    },
    {
      label: "X / Twitter",
      key: "twitter_url",
      placeholder: "https://x.com/kloptic",
    },
    {
      label: "LinkedIn",
      key: "linkedin_url",
      placeholder: "https://linkedin.com/company/kloptic",
    },
    {
      label: "YouTube",
      key: "youtube_url",
      placeholder: "https://youtube.com/@kloptic",
    },
    {
      label: "TikTok",
      key: "tiktok_url",
      placeholder: "https://tiktok.com/@kloptic",
    },
  ] as const;

  return (
    <form onSubmit={saveSettings}>

      {/* PAGE HEADER */}

      <header className="flex flex-wrap items-center justify-between gap-[20px] mb-[28px]">

        <div>

          <p className="text-[10px] uppercase tracking-[2px] text-[#d5ad65] font-semibold mb-[10px]">
            Publication configuration
          </p>

          <h1 className="text-[28px] md:text-[34px] font-bold">
            Website settings
          </h1>

          <p className="text-[13px] text-slate-400 mt-[8px]">
            Manage your publication identity and preferences.
          </p>

        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-[8px] bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] font-bold rounded-lg px-[18px] py-[12px] text-[13px] transition disabled:opacity-50 disabled:cursor-not-allowed"
        >

          {loading ? (
            <LoaderCircle
              size={17}
              className="animate-spin"
            />
          ) : (
            <Save size={17} />
          )}

          {loading ? "Saving..." : "Save settings"}

        </button>

      </header>

      {/* SUCCESS MESSAGE */}

      {success && (

        <div
          role="status"
          className="flex items-center gap-[12px] bg-green-500/10 border border-green-500/30 rounded-lg p-[16px] text-green-400 text-[13px] mb-[24px]"
        >

          <CheckCircle2 size={20} />

          {success}

        </div>

      )}

      {/* ERROR MESSAGE */}

      {error && (

        <div
          role="alert"
          className="flex items-center gap-[12px] bg-red-500/10 border border-red-500/30 rounded-lg p-[16px] text-red-400 text-[13px] mb-[24px]"
        >

          <AlertCircle size={20} />

          {error}

        </div>

      )}

      <fieldset
        disabled={loading}
        className="min-w-0 flex flex-col gap-[20px]"
      >

        {/* GENERAL SETTINGS */}

        <details open className={panelStyle}>

          <summary className={sectionHeader}>

            <div className="flex items-center gap-[14px]">

              <div className="w-[42px] h-[42px] rounded-lg bg-[#d5ad65]/10 flex items-center justify-center shrink-0">

                <Globe
                  size={21}
                  className="text-[#d5ad65]"
                />

              </div>

              <div>

                <h2 className="text-[15px] font-semibold">
                  General settings
                </h2>

                <p className="text-[11px] text-slate-500 mt-[5px]">
                  Your website identity and contact information.
                </p>

              </div>

            </div>

            <ChevronDown
              size={18}
              className="text-slate-400 shrink-0 group-open:rotate-180 transition-transform"
            />

          </summary>

          <div className={sectionBody}>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px]">

              <div>

                <label
                  htmlFor="site-name"
                  className={labelStyle}
                >
                  Website name
                </label>

                <input
                  id="site-name"
                  value={settings.site_name}
                  onChange={(e) =>
                    updateSetting(
                      "site_name",
                      e.target.value
                    )
                  }
                  className={inputStyle}
                  placeholder="Kloptic"
                />

              </div>

              <div>

                <label
                  htmlFor="tagline"
                  className={labelStyle}
                >
                  Website tagline
                </label>

                <input
                  id="tagline"
                  value={settings.tagline}
                  onChange={(e) =>
                    updateSetting(
                      "tagline",
                      e.target.value
                    )
                  }
                  className={inputStyle}
                  placeholder="Know more. See further."
                />

              </div>

            </div>

            <div>

              <label
                htmlFor="site-description"
                className={labelStyle}
              >
                Website description
              </label>

              <textarea
                id="site-description"
                rows={4}
                value={settings.site_description}
                onChange={(e) =>
                  updateSetting(
                    "site_description",
                    e.target.value
                  )
                }
                className={`${inputStyle} resize-y`}
              />

            </div>

            <div>

              <label
                htmlFor="contact-email"
                className={labelStyle}
              >
                Contact email
              </label>

              <input
                id="contact-email"
                type="text"
                inputMode="email"
                value={settings.contact_email}
                onChange={(e) =>
                  updateSetting(
                    "contact_email",
                    e.target.value
                  )
                }
                className={inputStyle}
                placeholder="Your verified contact email"
              />

              <p className="text-[11px] text-slate-500 mt-[8px]">
                Public contact address for your publication.
              </p>

            </div>

          </div>

        </details>

        {/* BRAND IDENTITY */}

        <details className={panelStyle}>

          <summary className={sectionHeader}>

            <div className="flex items-center gap-[14px]">

              <div className="w-[42px] h-[42px] rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0">

                <Palette
                  size={21}
                  className="text-purple-400"
                />

              </div>

              <div>

                <h2 className="text-[15px] font-semibold">
                  Brand identity
                </h2>

                <p className="text-[11px] text-slate-500 mt-[5px]">
                  Manage your website logo and favicon.
                </p>

              </div>

            </div>

            <ChevronDown
              size={18}
              className="text-slate-400 shrink-0 group-open:rotate-180 transition-transform"
            />

          </summary>

          <div className={sectionBody}>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-[24px]">

              {/* WEBSITE LOGO */}

              <div className="border border-slate-800 rounded-lg p-[18px] min-w-0">

                <label
                  htmlFor="logo-url"
                  className={labelStyle}
                >
                  Website logo
                </label>

                <div className="h-[130px] bg-[#0b1322] border border-dashed border-slate-700 rounded-lg flex items-center justify-center mb-[16px]">

                  {settings.logo_url ? (

                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={settings.logo_url}
                      alt="Website logo preview"
                      className="max-w-[80%] max-h-[90px] object-contain"
                    />

                  ) : (

                    <span className="text-[25px] font-bold text-white tracking-widest">
                      {settings.site_name.toUpperCase()}
                      <span className="text-[#d5ad65]">
                        .
                      </span>
                    </span>

                  )}

                </div>

                <ImageUploader
                  onUpload={(url) =>
                    updateSetting("logo_url", url)
                  }
                />

                <input
                  id="logo-url"
                  value={settings.logo_url}
                  onChange={(e) =>
                    updateSetting(
                      "logo_url",
                      e.target.value
                    )
                  }
                  className={`${inputStyle} mt-[12px]`}
                  placeholder="Or enter logo image URL"
                />

                {settings.logo_url && (

                  <button
                    type="button"
                    onClick={() =>
                      updateSetting("logo_url", "")
                    }
                    className="text-red-400 text-[12px] mt-[12px]"
                  >
                    Remove logo
                  </button>

                )}

                <p className="text-[11px] text-slate-500 mt-[10px]">
                  Recommended: transparent PNG or WebP.
                </p>

              </div>

              {/* FAVICON */}

              <div className="border border-slate-800 rounded-lg p-[18px] min-w-0">

                <label
                  htmlFor="favicon-url"
                  className={labelStyle}
                >
                  Website favicon
                </label>

                <div className="h-[130px] bg-[#0b1322] border border-dashed border-slate-700 rounded-lg flex items-center justify-center mb-[16px]">

                  {settings.favicon_url ? (

                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={settings.favicon_url}
                      alt="Favicon preview"
                      className="w-[64px] h-[64px] object-contain"
                    />

                  ) : (

                    <div className="w-[64px] h-[64px] rounded-xl bg-[#d5ad65] text-[#080f1e] flex items-center justify-center text-[30px] font-bold">

                      {settings.site_name.charAt(0).toUpperCase()}

                    </div>

                  )}

                </div>

                <ImageUploader
                  onUpload={(url) =>
                    updateSetting("favicon_url", url)
                  }
                />

                <input
                  id="favicon-url"
                  value={settings.favicon_url}
                  onChange={(e) =>
                    updateSetting(
                      "favicon_url",
                      e.target.value
                    )
                  }
                  className={`${inputStyle} mt-[12px]`}
                  placeholder="Or enter favicon image URL"
                />

                {settings.favicon_url && (

                  <button
                    type="button"
                    onClick={() =>
                      updateSetting("favicon_url", "")
                    }
                    className="text-red-400 text-[12px] mt-[12px]"
                  >
                    Remove favicon
                  </button>

                )}

                <p className="text-[11px] text-slate-500 mt-[10px]">
                  Recommended: square PNG, 512 x 512 pixels.
                </p>

              </div>

            </div>

          </div>

        </details>

        {/* SOCIAL MEDIA */}

        <details className={panelStyle}>

          <summary className={sectionHeader}>

            <div className="flex items-center gap-[14px]">

              <div className="w-[42px] h-[42px] rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">

                <Share2
                  size={21}
                  className="text-blue-400"
                />

              </div>

              <div>

                <h2 className="text-[15px] font-semibold">
                  Social media
                </h2>

                <p className="text-[11px] text-slate-500 mt-[5px]">
                  Connect your publication’s social profiles.
                </p>

              </div>

            </div>

            <ChevronDown
              size={18}
              className="text-slate-400 shrink-0 group-open:rotate-180 transition-transform"
            />

          </summary>

          <div className={sectionBody}>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px]">

              {socialFields.map((item) => (

                <div key={item.key}>

                  <label
                    htmlFor={item.key}
                    className={labelStyle}
                  >
                    {item.label}
                  </label>

                  <input
                    id={item.key}
                    value={settings[item.key]}
                    onChange={(e) =>
                      updateSetting(
                        item.key,
                        e.target.value
                      )
                    }
                    placeholder={item.placeholder}
                    className={inputStyle}
                  />

                </div>

              ))}

            </div>

            <p className="text-[12px] text-slate-500">
              Leave unused social media fields empty.
            </p>

          </div>

        </details>

        {/* SEO SETTINGS */}

        <details className={panelStyle}>

          <summary className={sectionHeader}>

            <div className="flex items-center gap-[14px]">

              <div className="w-[42px] h-[42px] rounded-lg bg-green-500/10 flex items-center justify-center shrink-0">

                <Search
                  size={21}
                  className="text-green-400"
                />

              </div>

              <div>

                <h2 className="text-[15px] font-semibold">
                  SEO settings
                </h2>

                <p className="text-[11px] text-slate-500 mt-[5px]">
                  Control your default search engine appearance.
                </p>

              </div>

            </div>

            <ChevronDown
              size={18}
              className="text-slate-400 shrink-0 group-open:rotate-180 transition-transform"
            />

          </summary>

          <div className={sectionBody}>

            <div>

              <div className="flex items-center justify-between mb-[8px]">

                <label
                  htmlFor="meta-title"
                  className="text-[12px] text-slate-300"
                >
                  Default meta title
                </label>

                <span className={`text-[11px] ${
                  settings.meta_title.length > 60
                    ? "text-yellow-400"
                    : "text-slate-500"
                }`}>

                  {settings.meta_title.length}/60

                </span>

              </div>

              <input
                id="meta-title"
                value={settings.meta_title}
                onChange={(e) =>
                  updateSetting(
                    "meta_title",
                    e.target.value
                  )
                }
                className={inputStyle}
              />

            </div>

            <div>

              <div className="flex items-center justify-between mb-[8px]">

                <label
                  htmlFor="meta-description"
                  className="text-[12px] text-slate-300"
                >
                  Default meta description
                </label>

                <span className={`text-[11px] ${
                  settings.meta_description.length > 160
                    ? "text-yellow-400"
                    : "text-slate-500"
                }`}>

                  {settings.meta_description.length}/160

                </span>

              </div>

              <textarea
                id="meta-description"
                rows={4}
                value={settings.meta_description}
                onChange={(e) =>
                  updateSetting(
                    "meta_description",
                    e.target.value
                  )
                }
                className={`${inputStyle} resize-y`}
              />

            </div>

            {/* SEO PREVIEW */}

            <div>

              <p className="text-[11px] text-slate-500 uppercase tracking-widest mb-[12px]">
                Search result preview
              </p>

              <div className="bg-white rounded-lg p-[20px]">

                <p className="text-[12px] text-slate-500">
                  {settings.site_name}
                </p>

                <h3 className="text-[#1a0dab] text-[19px] font-medium mt-[8px] break-words">

                  {settings.meta_title ||
                    settings.site_name}

                </h3>

                <p className="text-[13px] text-slate-600 leading-relaxed mt-[8px] break-words">

                  {settings.meta_description ||
                    settings.site_description}

                </p>

              </div>

            </div>

          </div>

        </details>

        {/* ADVERTISING SETTINGS */}

        <details className={panelStyle}>

          <summary className={sectionHeader}>

            <div className="flex items-center gap-[14px]">

              <div className="w-[42px] h-[42px] rounded-lg bg-yellow-500/10 flex items-center justify-center shrink-0">

                <Banknote
                  size={21}
                  className="text-yellow-400"
                />

              </div>

              <div>

                <h2 className="text-[15px] font-semibold">
                  Advertising settings
                </h2>

                <p className="text-[11px] text-slate-500 mt-[5px]">
                  Manage Google AdSense configuration.
                </p>

              </div>

            </div>

            <ChevronDown
              size={18}
              className="text-slate-400 shrink-0 group-open:rotate-180 transition-transform"
            />

          </summary>

          <div className={sectionBody}>

            <div className="flex items-center justify-between gap-[16px] bg-[#0b1322] border border-slate-800 rounded-lg p-[18px]">

              <div>

                <p className="text-[13px] font-medium">
                  Enable advertising
                </p>

                <p className="text-[11px] text-slate-500 mt-[6px]">
                  Allow ads when AdSense integration is ready.
                </p>

              </div>

              <button
                type="button"
                role="switch"
                aria-label="Enable advertising"
                aria-checked={settings.ads_enabled}
                onClick={() =>
                  updateSetting(
                    "ads_enabled",
                    !settings.ads_enabled
                  )
                }
                className={`relative w-[44px] h-[24px] rounded-full shrink-0 transition ${
                  settings.ads_enabled
                    ? "bg-[#d5ad65]"
                    : "bg-slate-700"
                }`}
              >

                <span className={`absolute top-[3px] left-[3px] w-[18px] h-[18px] bg-white rounded-full transition-transform ${
                  settings.ads_enabled
                    ? "translate-x-[20px]"
                    : "translate-x-0"
                }`} />

              </button>

            </div>

            <div>

              <label
                htmlFor="adsense-id"
                className={labelStyle}
              >
                AdSense publisher ID
              </label>

              <input
                id="adsense-id"
                value={settings.adsense_publisher_id}
                onChange={(e) =>
                  updateSetting(
                    "adsense_publisher_id",
                    e.target.value
                  )
                }
                className={inputStyle}
                placeholder="ca-pub-XXXXXXXXXXXXXXXX"
              />

            </div>

            <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-lg p-[15px]">

              <p className="text-[12px] text-yellow-400 leading-relaxed">
                Advertising requires an approved AdSense account
                and a completed website integration.
                Saving these settings alone will not display ads. The publisher ID must also match the site verification ID in lib/adsense-account.ts. Keep live advertising disabled until approval and applicable consent requirements are satisfied.
              </p>

            </div>

          </div>

        </details>

        {/* PUBLICATION PREFERENCES */}

        <details className={panelStyle}>

          <summary className={sectionHeader}>

            <div className="flex items-center gap-[14px]">

              <div className="w-[42px] h-[42px] rounded-lg bg-[#d5ad65]/10 flex items-center justify-center shrink-0">

                <Settings2
                  size={21}
                  className="text-[#d5ad65]"
                />

              </div>

              <div>

                <h2 className="text-[15px] font-semibold">
                  Publication preferences
                </h2>

                <p className="text-[11px] text-slate-500 mt-[5px]">
                  Configure article and newsletter preferences.
                </p>

              </div>

            </div>

            <ChevronDown
              size={18}
              className="text-slate-400 shrink-0 group-open:rotate-180 transition-transform"
            />

          </summary>

          <div className={sectionBody}>

            <div>

              <label
                htmlFor="default-author"
                className={labelStyle}
              >
                Default article author
              </label>

              <input
                id="default-author"
                value={settings.default_author}
                onChange={(e) =>
                  updateSetting(
                    "default_author",
                    e.target.value
                  )
                }
                className={inputStyle}
              />

            </div>

            <div>

              <label
                htmlFor="articles-per-page"
                className={labelStyle}
              >
                Articles per page
              </label>

              <select
                id="articles-per-page"
                value={settings.articles_per_page}
                onChange={(e) =>
                  updateSetting(
                    "articles_per_page",
                    Number(e.target.value)
                  )
                }
                className={inputStyle}
              >

                {Array.from(
                  { length: 50 },
                  (_, i) => i + 1
                ).map((number) => (

                  <option
                    key={number}
                    value={number}
                  >
                    {number} articles
                  </option>

                ))}

              </select>

              <p className="text-[11px] text-slate-500 mt-[8px]">
                Default number of articles displayed per page
                once public pagination is connected.
              </p>

            </div>

            {/* NEWSLETTER TOGGLE */}

            <div className="flex items-center justify-between gap-[16px] bg-[#0b1322] border border-slate-800 rounded-lg p-[18px]">

              <div>

                <p className="text-[13px] font-medium">
                  Enable newsletter
                </p>

                <p className="text-[11px] text-slate-500 mt-[6px]">
                  Show the newsletter section on the website
                  after settings integration.
                </p>

              </div>

              <button
                type="button"
                role="switch"
                aria-label="Enable newsletter"
                aria-checked={settings.newsletter_enabled}
                onClick={() =>
                  updateSetting(
                    "newsletter_enabled",
                    !settings.newsletter_enabled
                  )
                }
                className={`relative w-[44px] h-[24px] rounded-full shrink-0 transition ${
                  settings.newsletter_enabled
                    ? "bg-[#d5ad65]"
                    : "bg-slate-700"
                }`}
              >

                <span className={`absolute top-[3px] left-[3px] w-[18px] h-[18px] bg-white rounded-full transition-transform ${
                  settings.newsletter_enabled
                    ? "translate-x-[20px]"
                    : "translate-x-0"
                }`} />

              </button>

            </div>

          </div>

        </details>

      </fieldset>

      {/* BOTTOM SAVE BUTTON */}

      <div className="flex flex-wrap items-center justify-between gap-[16px] border-t border-slate-800 mt-[28px] pt-[24px]">

        <p className="text-[12px] text-slate-500">
          Remember to save your configuration changes.
        </p>

        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-[8px] bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] font-bold rounded-lg px-[20px] py-[12px] text-[13px] transition disabled:opacity-50 disabled:cursor-not-allowed"
        >

          {loading ? (
            <LoaderCircle
              size={17}
              className="animate-spin"
            />
          ) : (
            <Save size={17} />
          )}

          {loading ? "Saving..." : "Save settings"}

        </button>

      </div>

    </form>
  );
}