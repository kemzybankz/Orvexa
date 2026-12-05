"use client";

import { useState, useRef, useId } from "react";

import {
  Send,
  Mail,
  X,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

type Props = {
  subject: string;
  previewText: string;
  content: string;
};

export default function SendTestEmail({
  subject,
  previewText,
  content,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const headingId = useId();

  const [loading, setLoading] = useState(false);

  const [success, setSuccess] = useState("");

  const [error, setError] = useState("");

  function openDialog() {
    setSuccess("");
    setError("");
    dialogRef.current?.showModal();
  }

  async function sendTest() {
    if (loading) return;

    setError("");
    setSuccess("");

    if (!subject.trim() || !content.trim()) {
      setError(
        "Enter an email subject and newsletter content first."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "/api/admin/campaigns/test",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            subject,
            previewText,
            content,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to send test email."
        );
      }

      setSuccess(
        `Test email submitted for ${data.email}. Check your inbox and spam folder.`
      );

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

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        disabled={loading}
        className="inline-flex items-center justify-center gap-[9px] border border-slate-700 hover:border-[#d5ad65] text-slate-300 hover:text-[#d5ad65] rounded-lg px-[18px] py-[12px] text-[13px] transition"
      >
        <Send size={17} />
        Send test
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={headingId}
        onCancel={(event) => {
          if (loading) event.preventDefault();
        }}
        className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-[480px] bg-[#101a2c] text-white border border-slate-700 rounded-xl p-[26px] backdrop:bg-black/80 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center justify-between">

          <div className="w-[48px] h-[48px] rounded-xl bg-[#d5ad65]/10 text-[#d5ad65] flex items-center justify-center">
            <Mail size={24} />
          </div>

          <button
            type="button"
            disabled={loading}
            aria-label="Close dialog"
            onClick={() => dialogRef.current?.close()}
            className="text-slate-400 hover:text-white"
          >
            <X size={21} />
          </button>

        </div>

        <h2
          id={headingId}
          className="text-[22px] font-bold mt-[22px]"
        >
          Send a test email
        </h2>

        <p className="text-[13px] text-slate-400 leading-relaxed mt-[12px]">
          Send a copy of your newsletter to your
          configured test email address before
          delivering it to your audience.
        </p>

        <div className="bg-[#080f1e] border border-slate-800 rounded-lg p-[16px] mt-[20px]">

          <p className="text-[11px] text-slate-500">
            Email subject
          </p>

          <p className="text-[13px] text-white mt-[8px] break-words">
            [TEST] {subject || "Your newsletter subject"}
          </p>

        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-[10px] text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-[14px] mt-[18px] text-[12px]"
          >
            <AlertCircle size={18} className="shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-start gap-[10px] text-green-400 bg-green-500/10 border border-green-500/20 rounded-lg p-[14px] mt-[18px] text-[12px]"
          >
            <CheckCircle2 size={18} className="shrink-0" />
            {success}
          </div>
        )}

        <p className="text-[11px] text-slate-500 mt-[18px]">
          No emails will be sent to your subscribers.
        </p>

        <div className="flex justify-end gap-[10px] mt-[25px]">

          <button
            type="button"
            disabled={loading}
            onClick={() => dialogRef.current?.close()}
            className="border border-slate-700 rounded-lg px-[17px] py-[11px] text-[13px] text-slate-300"
          >
            {success ? "Close" : "Cancel"}
          </button>

          {!success && (
            <button
              type="button"
              disabled={loading}
              onClick={sendTest}
              className="inline-flex items-center gap-[8px] bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] rounded-lg px-[18px] py-[11px] text-[13px] font-bold disabled:opacity-50"
            >
              {loading ? (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <Send size={17} />
              )}

              {loading ? "Sending..." : "Send test email"}
            </button>
          )}

        </div>

      </dialog>
    </>
  );
}