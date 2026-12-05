"use client";

import { useState, useRef, useId } from "react";
import { useRouter } from "next/navigation";

import {
  Send,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  X,
  LockKeyhole,
} from "lucide-react";

type Props = {
  campaignId: string;
  queuedCount: number;
  sendingEnabled: boolean;
  campaignStatus: string;
};

export default function ProcessDelivery({
  campaignId,
  queuedCount,
  sendingEnabled,
  campaignStatus,
}: Props) {
  const router = useRouter();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();

  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const canProcess =
    sendingEnabled &&
    queuedCount > 0 &&
    ["queued", "sending"].includes(campaignStatus);

  function openDialog() {
    setConfirmed(false);
    setError("");
    setSuccess("");

    dialogRef.current?.showModal();
  }

  async function processBatch() {
    if (loading || !canProcess || !confirmed) {
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        "/api/admin/campaigns/process",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            campaignId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to process delivery batch."
        );
      }

      setSuccess(
        `${data.processed || 0} recipient records processed. Review the updated delivery statistics.`
      );

      setConfirmed(false);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );

    } finally {
      setLoading(false);
      router.refresh();
    }
  }

  return (
    <section className="bg-[#101a2c] border border-slate-800 rounded-xl p-6 mb-6">

      {/* SECTION HEADER */}

      <div className="flex flex-wrap items-start justify-between gap-5">

        <div className="flex items-start gap-3">

          <div className="w-11 h-11 rounded-lg bg-[#d5ad65]/10 text-[#d5ad65] flex items-center justify-center shrink-0">

            <Send size={21} />

          </div>

          <div>

            <h2 className="text-[16px] font-semibold text-white">
              Delivery controls
            </h2>

            <p className="text-[12px] text-slate-400 mt-2 leading-relaxed">

              Process queued newsletter deliveries
              in controlled batches.

            </p>

          </div>

        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => router.refresh()}
          className="inline-flex items-center gap-2 border border-slate-700 rounded-lg px-4 py-3 text-[12px] text-slate-300 hover:border-[#d5ad65] disabled:opacity-50"
        >
          <RefreshCw size={15} />

          Refresh statistics

        </button>

      </div>

      {/* QUEUE INFORMATION */}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">

        <div className="bg-[#080f1e] border border-slate-800 rounded-lg p-5">

          <p className="text-[12px] text-slate-500">
            Remaining queued recipients
          </p>

          <p className="text-[30px] font-bold text-[#d5ad65] mt-2">

            {queuedCount.toLocaleString("en-GB")}

          </p>

        </div>

        <div className="bg-[#080f1e] border border-slate-800 rounded-lg p-5">

          <p className="text-[12px] text-slate-500">
            Delivery configuration
          </p>

          <div className="flex items-center gap-2 mt-3">

            {sendingEnabled ? (

              <ShieldCheck
                size={20}
                className="text-green-400"
              />

            ) : (

              <LockKeyhole
                size={20}
                className="text-yellow-400"
              />

            )}

            <span
              className={`text-[15px] font-semibold ${
                sendingEnabled
                  ? "text-green-400"
                  : "text-yellow-400"
              }`}
            >

              {sendingEnabled
                ? "Enabled"
                : "Disabled"}

            </span>

          </div>

        </div>

      </div>

      {/* DISABLED NOTICE */}

      {!sendingEnabled && (

        <div className="flex items-start gap-3 bg-yellow-500/5 border border-yellow-500/20 text-yellow-400 rounded-lg p-4 mt-5">

          <LockKeyhole
            size={18}
            className="shrink-0"
          />

          <div>

            <p className="text-[13px] font-semibold">
              Bulk sending is disabled
            </p>

            <p className="text-[11px] leading-relaxed mt-2">

              A verified sending domain and completed
              production safeguards are required
              before campaign delivery can begin.

            </p>

          </div>

        </div>

      )}

      {/* PROCESS BUTTON */}

      <div className="flex flex-wrap items-center justify-between gap-4 mt-6">

        <p className="text-[11px] text-slate-500">

          Each request processes up to five recipients.

        </p>

        <button
          type="button"
          disabled={!canProcess || loading}
          onClick={openDialog}
          className="inline-flex items-center justify-center gap-2 bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] font-bold rounded-lg px-5 py-3 text-[13px] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Send size={17} />

          Process delivery batch

        </button>

      </div>

      {/* CONFIRMATION DIALOG */}

      <dialog
        ref={dialogRef}
        aria-labelledby={headingId}
        onCancel={(event) => {
          if (loading) event.preventDefault();
        }}
        className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-[500px] max-h-[90dvh] overflow-y-auto bg-[#101a2c] text-white border border-slate-700 rounded-xl p-6 backdrop:bg-black/80 backdrop:backdrop-blur-sm"
      >

        <div className="flex justify-between items-center">

          <div className="w-12 h-12 rounded-xl bg-[#d5ad65]/10 text-[#d5ad65] flex items-center justify-center">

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
          className="text-[22px] font-bold mt-5"
        >
          Process newsletter delivery?
        </h2>

        <p className="text-[13px] text-slate-400 leading-relaxed mt-3">

          This action will submit queued newsletter
          emails to the email provider.

        </p>

        <div className="bg-[#080f1e] border border-slate-800 rounded-lg p-5 mt-5">

          <p className="text-[12px] text-slate-500">
            Remaining recipients
          </p>

          <p className="text-[30px] font-bold text-[#d5ad65] mt-2">
            {queuedCount}
          </p>

          <p className="text-[11px] text-slate-500 mt-2">
            Maximum five recipients per batch.
          </p>

        </div>

        {!success && (

          <label className="flex items-start gap-3 bg-[#080f1e] border border-slate-800 rounded-lg p-4 mt-5">

            <input
              type="checkbox"
              checked={confirmed}
              disabled={loading}
              onChange={(event) =>
                setConfirmed(event.target.checked)
              }
              className="w-4 h-4 accent-[#d5ad65] mt-1 shrink-0"
            />

            <span className="text-[12px] text-slate-300 leading-relaxed">

              I understand that real newsletter
              emails will be submitted to eligible
              subscribers.

            </span>

          </label>

        )}

        {error && (

          <div
            role="alert"
            className="flex items-start gap-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg p-4 mt-5 text-[12px]"
          >

            <AlertCircle
              size={18}
              className="shrink-0"
            />

            {error}

          </div>

        )}

        {success && (

          <div
            role="status"
            className="flex items-start gap-3 bg-green-500/10 border border-green-500/20 text-green-400 rounded-lg p-4 mt-5 text-[12px]"
          >

            <CheckCircle2
              size={18}
              className="shrink-0"
            />

            {success}

          </div>

        )}

        <div className="flex flex-wrap justify-end gap-3 mt-6">

          <button
            type="button"
            disabled={loading}
            onClick={() => dialogRef.current?.close()}
            className="border border-slate-700 rounded-lg px-5 py-3 text-[13px] text-slate-300"
          >
            {success ? "Close" : "Cancel"}
          </button>

          {!success && (

            <button
              type="button"
              disabled={
                !confirmed ||
                !canProcess ||
                loading
              }
              onClick={processBatch}
              className="inline-flex items-center gap-2 bg-[#d5ad65] text-[#080f1e] font-bold rounded-lg px-5 py-3 text-[13px] disabled:opacity-40"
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
                ? "Processing..."
                : "Confirm delivery"}

            </button>

          )}

        </div>

      </dialog>

    </section>
  );
}