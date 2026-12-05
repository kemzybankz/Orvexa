"use client";

import { useState, useRef, useEffect } from "react";
import { useFormStatus } from "react-dom";

import {
  UserMinus,
  AlertTriangle,
  LoaderCircle,
  X,
} from "lucide-react";

type Props = {
  email: string;
};

export default function UnsubscribeButton({
  email,
}: Props) {
  const [open, setOpen] = useState(false);

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const { pending } = useFormStatus();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    }

    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-[6px] text-[11px] text-red-400 hover:text-red-300 border border-red-500/20 rounded-md px-[10px] py-[7px] transition disabled:opacity-50"
      >
        {pending ? (
          <LoaderCircle
            size={14}
            className="animate-spin"
          />
        ) : (
          <UserMinus size={14} />
        )}

        {pending
          ? "Processing..."
          : "Unsubscribe"}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="unsubscribe-heading"
        onClose={() => setOpen(false)}
        className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-[450px] bg-[#101a2c] text-white border border-slate-700 rounded-xl p-[26px] backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-start justify-between">

          <div className="w-[48px] h-[48px] rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center">

            <AlertTriangle size={24} />

          </div>

          <button
            type="button"
            aria-label="Close dialog"
            onClick={() => setOpen(false)}
            className="text-slate-400 hover:text-white"
          >
            <X size={20} />
          </button>

        </div>

        <h2
          id="unsubscribe-heading"
          className="text-[20px] font-bold mt-[22px]"
        >
          Unsubscribe this reader?
        </h2>

        <p className="text-[13px] text-slate-400 leading-relaxed mt-[12px]">

          You are about to unsubscribe:

        </p>

        <div className="bg-[#080f1e] border border-slate-800 rounded-lg p-[14px] mt-[12px] text-[13px] break-all text-[#d5ad65]">

          {email}

        </div>

        <p className="text-[12px] leading-relaxed text-slate-500 mt-[15px]">

          This reader will no longer be included
          in future newsletter campaigns.

          Their subscriber record will be preserved.

        </p>

        <div className="flex justify-end gap-[10px] mt-[28px]">

          <button
            type="button"
            autoFocus
            onClick={() => setOpen(false)}
            className="px-[18px] py-[11px] border border-slate-700 rounded-lg text-[13px] text-slate-300 hover:border-slate-500"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={pending}
            onClick={() => setOpen(false)}
            className="px-[18px] py-[11px] bg-red-600 hover:bg-red-700 text-white rounded-lg text-[13px] font-semibold disabled:opacity-50"
          >
            Confirm unsubscribe
          </button>

        </div>

      </dialog>
    </>
  );
}