"use client";

export default function DeleteButton() {
  return (
    <button
      type="submit"
      onClick={(e) => {
        const confirmed = window.confirm(
          "Are you sure you want to permanently delete this article?"
        );

        if (!confirmed) {
          e.preventDefault();
        }
      }}
      className="border border-red-500/30 text-red-400 hover:bg-red-500/10 rounded-lg px-[14px] py-[9px] text-sm transition"
    >
      Delete
    </button>
  );
}