"use client";

import { useState, useRef, useId } from "react";
import { useRouter } from "next/navigation";

import {
  Send,
  Users,
  ShieldCheck,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  X,
} from "lucide-react";

type Props = {
  campaignId: string;
  subject: string;
  activeSubscribers: number;
  hasUnsavedChanges: boolean;
};

export default function SendCampaign({
  campaignId,
  subject,
  activeSubscribers,
  hasUnsavedChanges,
}: Props) {
  const router = useRouter();

  const dialogRef = useRef<HTMLDialogElement>(null);

  const headingId = useId();

  const [scheduledAt, setScheduledAt] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [recipientCount, setRecipientCount] =
    useState(0);

  function openDialog() {
    setError("");
    setConfirmed(false);
    dialogRef.current?.showModal();
  }

  async function queueCampaign() {
    if (loading || success) return;

    setError("");

    if (hasUnsavedChanges) {
      setError(
        "Save your latest campaign changes before continuing."
      );
      return;
    }

    if (!confirmed) {
      setError(
        "Please confirm that you have reviewed the campaign."
      );
      return;
    }

    if (activeSubscribers === 0) {
      setError(
        "There are no confirmed subscribers available."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "/api/admin/campaigns/queue",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            campaignId,
            scheduledAt: scheduledAt ? new Date(scheduledAt + ":00+01:00").toISOString() : undefined,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to queue campaign."
        );
      }

      setRecipientCount(
        data.campaign?.recipients_count || 0
      );

      setSuccess(true);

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

  function returnToCampaigns() {
    dialogRef.current?.close();

    router.replace("/admin/campaigns");

    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        disabled={loading || success}
        className="inline-flex items-center justify-center gap-[9px] bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] font-bold rounded-lg px-[18px] py-[12px] text-[13px] disabled:opacity-50 transition"
      >
        <Send size={17} />

        Queue campaign

      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={headingId}
        onCancel={(event) => {
          if (loading || success) {
            event.preventDefault();
          }
        }}
        className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-[520px] max-h-[90dvh] overflow-y-auto bg-[#101a2c] text-white border border-slate-700 rounded-xl p-[26px] backdrop:bg-black/80 backdrop:backdrop-blur-sm"
      >

        {success ? (

          <div className="text-center">

            <div className="w-[75px] h-[75px] rounded-full bg-green-500/10 text-green-400 flex items-center justify-center mx-auto mb-[22px]">

              <CheckCircle2 size={38} />

            </div>

            <h2
              id={headingId}
              className="text-[24px] font-bold"
            >

              Campaign queued successfully!

            </h2>

            <p className="text-[13px] text-slate-400 leading-relaxed mt-[15px]">

              Your newsletter has been prepared for
              delivery to {recipientCount} confirmed
              subscribers.

            </p>

            <div className="bg-[#080f1e] border border-slate-800 rounded-lg p-[20px] mt-[24px]">

              <p className="text-[12px] text-slate-500">

                Queued recipients

              </p>

              <p className="text-[36px] font-bold text-[#d5ad65] mt-[8px]">

                {recipientCount.toLocaleString("en-GB")}

              </p>

            </div>

            <p className="text-[12px] text-slate-500 mt-[20px]">

              No emails have been sent yet.
              Manual delivery is a separate step unless you selected a scheduled delivery time.

            </p>

            <button
              type="button"
              onClick={returnToCampaigns}
              className="bg-[#d5ad65] text-[#080f1e] font-bold rounded-lg px-[22px] py-[12px] text-[13px] mt-[25px]"
            >

              Return to campaigns

            </button>

          </div>

        ) : (

          <>

            {/* HEADER */}

            <div className="flex items-center justify-between">

              <div className="w-[48px] h-[48px] rounded-xl bg-[#d5ad65]/10 text-[#d5ad65] flex items-center justify-center">

                <Send size={23} />

              </div>

              <button
                type="button"
                disabled={loading}
                aria-label="Close dialog"
                onClick={() => dialogRef.current?.close()}
                className="text-slate-400 hover:text-white"
              >

                <X size={22} />

              </button>

            </div>

            <h2
              id={headingId}
              className="text-[22px] font-bold mt-[22px]"
            >

              Ready to queue your newsletter?

            </h2>

            <p className="text-[13px] text-slate-400 leading-relaxed mt-[12px]">

              Review your campaign information
              before preparing it for delivery.

            </p>

            {/* CAMPAIGN INFORMATION */}

            <div className="bg-[#080f1e] border border-slate-800 rounded-lg p-[18px] mt-[22px]">

              <p className="text-[11px] text-slate-500">

                Email subject

              </p>

              <p className="text-[14px] font-semibold mt-[8px] break-words">

                {subject || "No subject"}

              </p>

              <div className="border-t border-slate-800 mt-[18px] pt-[18px]">

                <div className="flex items-center gap-[8px] text-[12px] text-slate-400">

                  <Users size={16} />

                  Estimated eligible recipients

                </div>

                <p className="text-[32px] font-bold text-[#d5ad65] mt-[8px]">

                  {activeSubscribers.toLocaleString("en-GB")}

                </p>

                <p className="text-[11px] text-slate-500 mt-[6px]">

                  Confirmed active subscribers

                </p>

              </div>

            </div>

            {/* DELIVERY SAFEGUARDS */}

            <div className="space-y-[12px] mt-[22px]">

              {[
                "Confirmed subscribers only",
                "Duplicate queue protection",
                "Individual delivery records",
              ].map((item) => (

                <div
                  key={item}
                  className="flex items-center gap-[10px] text-[12px] text-slate-300"
                >

                  <ShieldCheck
                    size={17}
                    className="text-green-400"
                  />

                  {item}

                </div>

              ))}

            </div>

            {/* UNSAVED CHANGES */}

            {hasUnsavedChanges && (

              <div className="flex items-start gap-[10px] bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 rounded-lg p-[14px] mt-[20px] text-[12px]">

                <AlertTriangle
                  size={18}
                  className="shrink-0"
                />

                Save your latest changes before
                queuing this campaign.

              </div>

            )}

            <label className="block mt-5 text-sm text-slate-300">
              Optional automatic delivery time (Nigeria / WAT)
              <input type="datetime-local" value={scheduledAt} onChange={e=>setScheduledAt(e.target.value)} disabled={loading} className="block w-full mt-2 bg-[#080f1e] border border-slate-700 rounded-lg p-3 text-white" />
              <span className="block text-xs mt-2 text-slate-400">Leave blank for manual delivery. Automatic delivery requires the server sending switches and scheduler to be enabled. Recipients are selected when queued.</span>
            </label>
            {/* CONFIRMATION */}

            <label className="flex items-start gap-[12px] bg-[#080f1e] border border-slate-800 rounded-lg p-[15px] mt-[22px] cursor-pointer">

              <input
                type="checkbox"
                checked={confirmed}
                disabled={loading}
                onChange={(event) =>
                  setConfirmed(event.target.checked)
                }
                className="w-[17px] h-[17px] accent-[#d5ad65] mt-[2px] shrink-0"
              />

              <span className="text-[12px] leading-relaxed text-slate-300">

                I have reviewed the saved campaign
                content and understand that it
                will be locked against further editing.

              </span>

            </label>

            {/* ERROR */}

            {error && (

              <div
                role="alert"
                className="flex items-start gap-[10px] bg-red-500/10 border border-red-500/20 rounded-lg p-[14px] text-red-400 text-[12px] mt-[18px]"
              >

                <AlertCircle
                  size={18}
                  className="shrink-0"
                />

                {error}

              </div>

            )}

            {/* ACTIONS */}

            <div className="flex flex-wrap justify-end gap-[10px] mt-[26px]">

              <button
                type="button"
                disabled={loading}
                onClick={() => dialogRef.current?.close()}
                className="border border-slate-700 rounded-lg px-[18px] py-[11px] text-[13px] text-slate-300"
              >

                Cancel

              </button>

              <button
                type="button"
                disabled={loading}
                onClick={queueCampaign}
                className="inline-flex items-center gap-[9px] bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] font-bold rounded-lg px-[18px] py-[11px] text-[13px] disabled:opacity-40 disabled:cursor-not-allowed"
              >

                {loading ? (

                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />

                ) : (

                  <Send size={17} />

                )}

                {loading
                  ? "Preparing..."
                  : "Confirm campaign"}

              </button>

            </div>

          </>

        )}

      </dialog>
    </>
  );
}
