"use client";

import { useState, useRef, useId } from "react";
import { useRouter } from "next/navigation";

import {
  Trash2,
  AlertTriangle,
  LoaderCircle,
  X,
} from "lucide-react";

type Props = {
  campaignId: string;
  title: string;
};

export default function DeleteCampaign({
  campaignId,
  title,
}: Props) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function deleteCampaign() {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "/api/admin/campaigns/delete",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ campaignId }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to delete campaign."
        );
      }

      dialogRef.current?.close();
      router.refresh();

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
        aria-label={`Delete ${title}`}
        title="Delete draft"
        onClick={() => {
          setError("");
          dialogRef.current?.showModal();
        }}
        className="inline-flex items-center justify-center gap-2 border border-red-500/20 text-red-400 hover:bg-red-500/10 rounded-lg px-3 py-2 text-[11px] transition"
      >
        <Trash2 size={14} />
        Delete
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={headingId}
        onCancel={(event) => {
          if (loading) event.preventDefault();
        }}
        className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-[450px] bg-[#101a2c] text-white border border-slate-700 rounded-xl p-6 backdrop:bg-black/80 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center justify-between">
          <div className="w-12 h-12 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center">
            <AlertTriangle size={24} />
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
          className="text-xl font-bold mt-5"
        >
          Delete campaign draft?
        </h2>

        <p className="text-[13px] text-slate-400 mt-3">
          You are about to permanently delete:
        </p>

        <div className="bg-[#080f1e] border border-slate-800 rounded-lg p-4 mt-4 text-[13px] text-[#d5ad65] break-words">
          {title}
        </div>

        <p className="text-[12px] text-slate-500 mt-4 leading-relaxed">
          This action cannot be undone.
          Subscriber records will not be affected.
        </p>

        {error && (
          <div
            role="alert"
            className="bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg p-3 mt-4 text-[12px]"
          >
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3 mt-6">
          <button
            type="button"
            autoFocus
            disabled={loading}
            onClick={() => dialogRef.current?.close()}
            className="border border-slate-700 rounded-lg px-4 py-3 text-[13px] text-slate-300"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={deleteCampaign}
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white rounded-lg px-4 py-3 text-[13px] font-semibold disabled:opacity-50"
          >
            {loading ? (
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
            ) : (
              <Trash2 size={16} />
            )}

            {loading ? "Deleting..." : "Delete draft"}
          </button>
        </div>
      </dialog>
    </>
  );
}