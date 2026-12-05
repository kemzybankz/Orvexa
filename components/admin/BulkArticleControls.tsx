"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

type Action = "publish" | "unpublish" | "category" | "delete";
type Row = { id: string; title: string; status: string; category: string };
type Selection = { ids: string[]; toggle: (id: string) => void; toggleAll: () => void; all: boolean; busy: boolean };
const Context = createContext<Selection | null>(null);
const control = "rounded-lg border border-slate-700 bg-[#0b1322] px-3 py-2 text-[13px] text-white disabled:opacity-50";
const names: Record<Action, string> = { publish: "Publish drafts", unpublish: "Unpublish articles", category: "Change category", delete: "Delete drafts permanently" };

export function ArticleCheckbox({ id, title }: { id: string; title: string }) {
  const ctx = useContext(Context);
  if (!ctx) return null;
  return <input type="checkbox" className="h-4 w-4 accent-[#d5ad65]" aria-label={`Select ${title}`} checked={ctx.ids.includes(id)} disabled={ctx.busy} onChange={() => ctx.toggle(id)} />;
}
export function SelectAllArticles() {
  const ctx = useContext(Context);
  if (!ctx) return null;
  return <input type="checkbox" className="h-4 w-4 accent-[#d5ad65]" aria-label="Select all articles on this page" checked={ctx.all} ref={el => { if (el) el.indeterminate = !ctx.all && ctx.ids.length > 0; }} disabled={ctx.busy} onChange={ctx.toggleAll} />;
}

export default function BulkArticleControls({ rows, categories, children }: { rows: Row[]; categories: string[]; children: ReactNode }) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [action, setAction] = useState<Action>("publish");
  const [category, setCategory] = useState("");
  const [confirmation, setConfirmation] = useState(false);
  const [deleteWord, setDeleteWord] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const locked = useRef(false);
  const ids = selected.filter(id => rows.some(row => row.id === id));
  const all = rows.length > 0 && ids.length === rows.length;
  const eligible = rows.filter(row => ids.includes(row.id) && (action === "publish" ? row.status === "draft" && categories.includes(row.category) : action === "delete" ? row.status === "draft" : action === "unpublish" ? row.status === "published" : true));
  const frozen = busy || confirmation;
  const toggle = (id: string) => setSelected(old => old.includes(id) ? old.filter(v => v !== id) : [...old, id]);
  async function apply() {
    if (locked.current || !eligible.length || (action === "category" && !categories.includes(category)) || (action === "delete" && deleteWord !== "DELETE")) return;
    locked.current = true;
    setBusy(true); setMessage(""); setFailed(false);
    try {
      const response = await fetch("/api/admin/articles/bulk", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: eligible.map(row => row.id), action, ...(action === "category" ? { category } : {}), ...(action === "delete" ? { confirmDelete: deleteWord } : {}) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Request failed.");
      setMessage(data.message); setSelected([]); setConfirmation(false); setDeleteWord("");
    } catch (error) {
      setFailed(true); setMessage(error instanceof Error ? error.message : "Request failed. Refresh and check article statuses."); setConfirmation(false); setDeleteWord(""); setSelected([]);
    } finally { locked.current = false; setBusy(false); router.refresh(); }
  }
  return <Context.Provider value={{ ids, toggle, toggleAll: () => setSelected(all ? [] : rows.map(row => row.id)), all, busy: frozen }}>
    <div className="border-b border-slate-800 bg-[#101a2c] p-[18px] space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-[13px] font-semibold text-[#d5ad65]">{ids.length} selected</span>
        <button type="button" className="text-xs text-slate-300 underline disabled:opacity-50" disabled={frozen || !ids.length} onClick={() => setSelected([])}>Clear selection</button>
        <select aria-label="Bulk action" className={control} value={action} disabled={frozen} onChange={event => setAction(event.target.value as Action)}>{Object.entries(names).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
        {action === "category" && <select aria-label="New category" value={category} disabled={frozen} className={control} onChange={event => setCategory(event.target.value)}><option value="">Choose category</option>{categories.map(name => <option key={name}>{name}</option>)}</select>}
        <button type="button" className="rounded-lg bg-[#d5ad65] text-[#080f1e] px-4 py-2 text-[13px] font-bold disabled:opacity-40" disabled={frozen || !eligible.length || (action === "category" && !categories.includes(category))} onClick={() => { setMessage(""); setDeleteWord(""); setConfirmation(true); }}>Review action</button>
      </div>
      <p className="text-xs text-slate-400">Selection applies to this page only. {eligible.length} eligible for this action. Published articles cannot be bulk deleted; publishing requires an active category.</p>
      {confirmation && <div className="rounded-lg border border-[#d5ad65]/40 bg-[#0b1322] p-4 space-y-3" role="region" aria-label="Confirm bulk action">
        <p className="font-semibold text-sm text-white">{names[action]} — {eligible.length} article(s){action === "category" ? ` → ${category}` : ""}</p>
        <p className="text-xs text-slate-400">{ids.length - eligible.length} selected article(s) will not be changed.</p>
        <ul className="list-disc pl-5 text-xs text-slate-300 max-h-40 overflow-y-auto">{eligible.map(row => <li key={row.id}>{row.title}</li>)}</ul>
        {action === "delete" && <label className="block text-sm text-red-300">Permanent deletion. Type DELETE to confirm.<input value={deleteWord} onChange={event => setDeleteWord(event.target.value)} disabled={busy} className={`${control} block mt-2`} autoComplete="off" /></label>}
        <div className="flex flex-wrap gap-2"><button type="button" className={`rounded-lg px-4 py-2 text-sm font-bold disabled:opacity-40 ${action === "delete" ? "bg-red-600 text-white" : "bg-[#d5ad65] text-[#080f1e]"}`} onClick={apply} disabled={busy || (action === "delete" && deleteWord !== "DELETE")}>{busy ? "Working…" : "Confirm action"}</button><button type="button" className={control} disabled={busy} onClick={() => { setConfirmation(false); setDeleteWord(""); }}>Cancel</button></div>
      </div>}
      {message && <p role={failed ? "alert" : "status"} className={`text-sm ${failed ? "text-red-400" : "text-green-400"}`}>{message}</p>}
    </div>
    {children}
  </Context.Provider>;
}
