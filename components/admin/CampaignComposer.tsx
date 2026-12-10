"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import CampaignPreview from "./CampaignPreview";
import SendTestEmail from "./SendTestEmail";
import SendCampaign from "./SendCampaign";

import {
  ArrowLeft,
  Save,
  Mail,
  FileText,
  Users,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Info,
  Eye,
} from "lucide-react";

import { createClient } from "../../lib/supabase/client";
import RichTextEditor from "./RichTextEditor";

type Campaign = {
  id: string;
  title: string;
  subject: string;
  preview_text: string | null;
  content: string;
};

type Props = {
  campaign?: Campaign;
  activeSubscribers: number;
  siteName: string;
};

export default function CampaignComposer({
  campaign,
  activeSubscribers,
  siteName,
}: Props) {
  const router = useRouter();

  const [title, setTitle] = useState(
    campaign?.title || ""
  );

  const [subject, setSubject] = useState(
    campaign?.subject || ""
  );

  const [previewText, setPreviewText] = useState(
    campaign?.preview_text || ""
  );

  const [content, setContent] = useState(
  campaign?.content || ""
);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const isEditing = Boolean(campaign);

  // SAVE CAMPAIGN

  async function saveCampaign(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");

    const formData = new FormData(
      event.currentTarget
    );

    const content = String(
      formData.get("content") || ""
    );

    if (!title.trim()) {
      setError("Please enter a campaign name.");
      return;
    }

    if (!subject.trim()) {
      setError("Please enter an email subject.");
      return;
    }

    if (content.length > 200000) {
      setError("Your newsletter content is too long.");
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
        router.replace("/admin/login");
        return;
      }

      const payload = {
        title: title.trim(),
        subject: subject.trim(),
        preview_text: previewText.trim(),
        content,
        updated_at: new Date().toISOString(),
      };

      if (campaign) {
        // UPDATE EXISTING DRAFT

        const { data, error } = await supabase
          .from("newsletter_campaigns")
          .update(payload)
          .eq("id", campaign.id)
          .eq("status", "draft")
          .select("id")
          .maybeSingle();

        if (error || !data) {
          throw new Error(
            "Unable to update this campaign draft."
          );
        }

        setSuccess(
          "Campaign draft updated successfully."
        );

        router.refresh();

      } else {
        // CREATE NEW DRAFT

        const { data, error } = await supabase
          .from("newsletter_campaigns")
          .insert({
            ...payload,
            status: "draft",
          })
          .select("id")
          .single();

        if (error || !data) {
          throw new Error(
            "Unable to save your campaign draft."
          );
        }

        router.replace(
          `/admin/campaigns/edit?id=${data.id}`
        );

        router.refresh();
      }

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );

    } finally {
      setLoading(false);
    }
  }

  const inputStyle =
    "w-full bg-[#0b1322] border border-slate-700 rounded-lg px-[15px] py-[13px] text-[13px] text-white placeholder:text-slate-600 outline-none focus:border-[#d5ad65] transition";

  const cardStyle =
    "bg-[#101a2c] border border-slate-800 rounded-xl p-[22px] md:p-[26px]";

  return (
    <main className="min-h-screen text-white">

      <form
        onSubmit={saveCampaign}
        className="max-w-[1450px] mx-auto px-[16px] md:px-[30px] py-[28px]"
      >

        {/* BACK NAVIGATION */}

        <Link
          href="/admin/campaigns"
          className="inline-flex items-center gap-[8px] text-[12px] text-slate-400 hover:text-[#d5ad65] mb-[24px]"
        >
          <ArrowLeft size={16} />

          Back to campaigns

        </Link>

        {/* PAGE HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-[20px] mb-[28px]">

          <div>

            <div className="flex items-center gap-[8px] mb-[9px]">

              <span className="w-[7px] h-[7px] bg-[#d5ad65] rounded-full" />

              <span className="text-[10px] uppercase tracking-[2px] text-[#d5ad65] font-semibold">

                Newsletter workspace

              </span>

            </div>

            <h1 className="text-[28px] md:text-[32px] font-bold tracking-tight">

              {isEditing
                ? "Edit campaign"
                : "Create campaign"}

            </h1>

            <p className="text-[13px] text-slate-400 mt-[8px]">

              Deliver meaningful stories directly
              to your readers.

            </p>

          </div>

          <div className="flex flex-wrap gap-[10px]">

            <span className="inline-flex items-center px-[14px] py-[10px] text-[12px] border border-yellow-500/20 bg-yellow-500/10 text-yellow-400 rounded-lg">

              Draft

            </span>

            <CampaignPreview
              subject={subject}
              previewText={previewText}
              content={content}
              siteName={siteName}
            />

            <SendTestEmail
              subject={subject}
              previewText={previewText}
              content={content}
            />

            {campaign && (
              <SendCampaign
                campaignId={campaign.id}
                subject={campaign.subject}
                activeSubscribers={activeSubscribers}
                hasUnsavedChanges={
  title.trim() !== (campaign.title || "").trim() ||
  subject.trim() !== (campaign.subject || "").trim() ||
  previewText.trim() !== (campaign.preview_text || "").trim() ||
  content.trim() !== (campaign.content || "").trim()
}
              />
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-[9px] bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] font-bold rounded-lg px-[18px] py-[12px] text-[13px] disabled:opacity-50 transition"
            >

              {loading ? (

                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />

              ) : (

                <Save size={17} />

              )}

              {loading
                ? "Saving..."
                : "Save draft"}

            </button>

          </div>

        </div>

        {/* ERROR MESSAGE */}

        {error && (

          <div
            role="alert"
            className="flex items-center gap-[12px] bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-[16px] mb-[24px] text-[13px]"
          >

            <AlertCircle
              size={19}
              className="shrink-0"
            />

            {error}

          </div>

        )}

        {/* SUCCESS MESSAGE */}

        {success && (

          <div
            role="status"
            className="flex items-center gap-[12px] bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg p-[16px] mb-[24px] text-[13px]"
          >

            <CheckCircle2
              size={19}
              className="shrink-0"
            />

            {success}

          </div>

        )}

        {/* MAIN COMPOSER LAYOUT */}

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-[24px]">

          {/* LEFT COLUMN */}

          <div className="min-w-0 space-y-[24px]">

            {/* CAMPAIGN DETAILS */}

            <section className={cardStyle}>

              <div className="flex items-center gap-[12px] mb-[25px]">

                <Mail
                  size={21}
                  className="text-[#d5ad65]"
                />

                <div>

                  <h2 className="text-[16px] font-semibold">

                    Campaign details

                  </h2>

                  <p className="text-[12px] text-slate-500 mt-[5px]">

                    Configure your newsletter information.

                  </p>

                </div>

              </div>

              <div className="space-y-[23px]">

                {/* CAMPAIGN NAME */}

                <div>

                  <label
                    htmlFor="campaign-title"
                    className="block text-[13px] font-medium mb-[10px]"
                  >

                    Campaign name

                  </label>

                  <input
                    id="campaign-title"
                    type="text"
                    value={title}
                    onChange={(e) =>
                      setTitle(e.target.value)
                    }
                    placeholder="The Kloptic Weekly — Edition 001"
                    maxLength={150}
                    required
                    className={inputStyle}
                  />

                  <p className="text-[11px] text-slate-500 mt-[8px]">

                    Internal name. Subscribers will not
                    see this field.

                  </p>

                </div>

                {/* EMAIL SUBJECT */}

                <div>

                  <div className="flex justify-between gap-[10px] mb-[10px]">

                    <label
                      htmlFor="campaign-subject"
                      className="text-[13px] font-medium"
                    >

                      Email subject

                    </label>

                    <span className="text-[11px] text-slate-500">

                      {subject.length}/150

                    </span>

                  </div>

                  <input
                    id="campaign-subject"
                    type="text"
                    value={subject}
                    onChange={(e) =>
                      setSubject(e.target.value)
                    }
                    placeholder="Discover the ideas shaping tomorrow"
                    maxLength={150}
                    required
                    className={inputStyle}
                  />

                  <p className="text-[11px] text-slate-500 mt-[8px]">

                    Keep your subject clear, interesting
                    and relevant.

                  </p>

                </div>

                {/* PREVIEW TEXT */}

                <div>

                  <div className="flex justify-between gap-[10px] mb-[10px]">

                    <label
                      htmlFor="campaign-preview"
                      className="text-[13px] font-medium"
                    >

                      Preview text

                    </label>

                    <span className="text-[11px] text-slate-500">

                      {previewText.length}/200

                    </span>

                  </div>

                  <textarea
                    id="campaign-preview"
                    value={previewText}
                    onChange={(e) =>
                      setPreviewText(e.target.value)
                    }
                    placeholder="Give your readers a reason to open this email..."
                    maxLength={200}
                    rows={3}
                    className={`${inputStyle} resize-y`}
                  />

                  <p className="text-[11px] text-slate-500 mt-[8px]">

                    Appears beside or below the subject
                    in supported email inboxes.

                  </p>

                </div>

              </div>

            </section>

            {/* NEWSLETTER EDITOR */}

            <section className={cardStyle}>

              <div className="flex items-center gap-[12px] mb-[24px]">

                <FileText
                  size={21}
                  className="text-[#d5ad65]"
                />

                <div>

                  <h2 className="text-[16px] font-semibold">

                    Newsletter content

                  </h2>

                  <p className="text-[12px] text-slate-500 mt-[5px]">

                    Write and format your email content.

                  </p>

                </div>

              </div>

             <RichTextEditor
  name="content"
  content={content}
  onChange={setContent}
/>

              <div className="flex items-start gap-[10px] text-[11px] text-slate-500 mt-[18px] leading-relaxed">

                <Info
                  size={16}
                  className="shrink-0 text-[#d5ad65]"
                />

                Use clear headings, short paragraphs,
                relevant images and meaningful links.

              </div>

            </section>

          </div>

          {/* RIGHT COLUMN */}

          <aside className="min-w-0 space-y-[24px]">

            {/* CAMPAIGN AUDIENCE */}

            <section className={cardStyle}>

              <div className="flex items-center gap-[10px] mb-[22px]">

                <Users
                  size={20}
                  className="text-[#d5ad65]"
                />

                <h2 className="text-[15px] font-semibold">

                  Campaign audience

                </h2>

              </div>

              <p className="text-[12px] text-slate-400">

                Eligible recipients

              </p>

              <p className="text-[36px] text-[#d5ad65] font-bold mt-[8px]">

                {activeSubscribers.toLocaleString("en-GB")}

              </p>

              <div className="flex items-center gap-[8px] text-green-400 text-[12px] mt-[12px]">

                <CheckCircle2 size={16} />

                Confirmed active subscribers

              </div>

              <div className="border-t border-slate-800 mt-[22px] pt-[18px]">

                <div className="flex items-start gap-[9px]">

                  <ShieldCheck
                    size={17}
                    className="text-slate-400 shrink-0"
                  />

                  <p className="text-[11px] leading-relaxed text-slate-500">

                    Pending and unsubscribed readers
                    will automatically be excluded
                    when campaign delivery is enabled.

                  </p>

                </div>

              </div>

              <Link
                href="/admin/subscribers"
                className="inline-block text-[12px] text-[#d5ad65] hover:underline mt-[20px]"
              >

                Manage subscribers →

              </Link>

            </section>

            {/* INBOX PREVIEW */}

            <section className={cardStyle}>

              <div className="flex items-center gap-[10px] mb-[20px]">

                <Eye
                  size={20}
                  className="text-[#d5ad65]"
                />

                <h2 className="text-[15px] font-semibold">

                  Inbox preview

                </h2>

              </div>

              <div className="bg-[#0b1322] border border-slate-800 rounded-lg p-[16px]">

                <div className="flex items-center gap-[10px]">

                  <div className="w-[35px] h-[35px] bg-[#d5ad65]/10 text-[#d5ad65] rounded-full flex items-center justify-center font-bold">

                    {siteName.charAt(0).toUpperCase()}

                  </div>

                  <span className="text-[13px] font-semibold">

                    {siteName}

                  </span>

                </div>

                <p className="text-[13px] font-semibold mt-[15px] break-words">

                  {subject || "Your email subject"}

                </p>

                <p className="text-[12px] text-slate-500 leading-relaxed mt-[8px] break-words">

                  {previewText ||
                    "Your email preview text will appear here."}

                </p>

              </div>

              <p className="text-[10px] text-slate-500 mt-[12px] leading-relaxed">

                Actual inbox appearance may vary
                between email providers.

              </p>

            </section>

            {/* CAMPAIGN CHECKLIST */}

            <section className={cardStyle}>

              <h2 className="text-[15px] font-semibold mb-[20px]">

                Campaign checklist

              </h2>

              <div className="space-y-[16px]">

                {[
                  {
                    label: "Campaign name",
                    complete: Boolean(title.trim()),
                  },
                  {
                    label: "Email subject",
                    complete: Boolean(subject.trim()),
                  },
                  {
                    label: "Preview text",
                    complete: Boolean(previewText.trim()),
                  },
                  {
                    label: "Eligible audience",
                    complete: activeSubscribers > 0,
                  },
                ].map((item) => (

                  <div
                    key={item.label}
                    className="flex items-center gap-[10px] text-[12px]"
                  >

                    {item.complete ? (

                      <CheckCircle2
                        size={17}
                        className="text-green-400"
                      />

                    ) : (

                      <span className="w-[17px] h-[17px] rounded-full border border-slate-600" />

                    )}

                    <span
                      className={
                        item.complete
                          ? "text-slate-300"
                          : "text-slate-500"
                      }
                    >

                      {item.label}

                    </span>

                  </div>

                ))}

              </div>

            </section>

          </aside>

        </div>

        {/* BOTTOM ACTIONS */}

        <div className="flex flex-wrap items-center justify-between gap-[16px] mt-[28px] border-t border-slate-800 pt-[24px]">

          <p className="text-[12px] text-slate-500">

            Saving a draft does not send any emails.

          </p>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-[9px] bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] font-bold px-[20px] py-[12px] rounded-lg text-[13px] disabled:opacity-50"
          >

            {loading ? (

              <LoaderCircle
                size={17}
                className="animate-spin"
              />

            ) : (

              <Save size={17} />

            )}

            {loading ? "Saving..." : "Save draft"}

          </button>

        </div>

      </form>

    </main>
  );
}



