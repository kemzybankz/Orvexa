"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  RefreshCw,
  LoaderCircle,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

type Props = {
  campaignId: string;
};

export default function RecoverDeliveries({
  campaignId,
}: Props) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function recover() {
    if (loading) return;

    const confirmed = window.confirm(
      "Check for interrupted deliveries? No emails will be resent."
    );

    if (!confirmed) return;

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        "/api/admin/campaigns/recover",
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
          data.message || "Recovery failed."
        );
      }

      setMessage(data.message);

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
    <section className="bg-[#101a2c] border border-slate-800 rounded-xl p-6 mb-6">

      <div className="flex flex-wrap justify-between items-start gap-4">

        <div className="flex items-start gap-3">

          <div className="w-11 h-11 rounded-lg bg-yellow-500/10 text-yellow-400 flex items-center justify-center shrink-0">

            <AlertTriangle size={21} />

          </div>

          <div>

            <h2 className="text-[16px] font-semibold text-white">
              Delivery recovery
            </h2>

            <p className="text-[12px] text-slate-400 mt-2 leading-relaxed max-w-[500px]">

              Identify deliveries that have been stuck
              in processing for more than 30 minutes.

              Interrupted deliveries are marked for
              review without resending emails.

            </p>

          </div>

        </div>

        <button
          type="button"
          disabled={loading}
          onClick={recover}
          className="inline-flex items-center gap-2 border border-slate-700 hover:border-[#d5ad65] rounded-lg px-4 py-3 text-[12px] text-[#d5ad65] disabled:opacity-50"
        >

          {loading ? (

            <LoaderCircle
              size={16}
              className="animate-spin"
            />

          ) : (

            <RefreshCw size={16} />

          )}

          {loading
            ? "Checking deliveries..."
            : "Recover interrupted deliveries"}

        </button>

      </div>

      {message && (

        <div
          role="status"
          className="flex items-center gap-3 mt-5 p-4 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-[12px]"
        >

          <CheckCircle2 size={18} />
          {message}

        </div>

      )}

      {error && (

        <div
          role="alert"
          className="flex items-center gap-3 mt-5 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-[12px]"
        >

          <AlertCircle size={18} />
          {error}

        </div>

      )}

    </section>
  );
}