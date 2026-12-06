import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { CalendarClock } from "lucide-react";
import { createClient } from "../../../../lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user || user.id !== process.env.NEXT_PUBLIC_ADMIN_UID) redirect("/admin/login");
  return supabase;
}
const base = "/admin/articles/scheduled";
function notice(message: string): never { redirect(`${base}?message=${encodeURIComponent(message)}`); }
function watInput(value: string | null) {
  return value ? new Date(new Date(value).getTime() + 3600000).toISOString().slice(0, 16) : "";
}
async function saveSchedule(form: FormData) {
  "use server";
  const supabase = await requireAdmin();
  const id = String(form.get("id") || "");
  const action = String(form.get("action") || "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) || !["schedule", "cancel"].includes(action)) notice("Invalid request.");
  let scheduled_at: string | null = null;
  if (action === "schedule") {
    const local = String(form.get("when") || "");
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) notice("Choose a valid date and time in WAT.");
    const date = new Date(`${local}:00+01:00`);
    if (!Number.isFinite(date.getTime()) || watInput(date.toISOString()) !== local || date.getTime() <= Date.now()) notice("Choose a future date and time.");
    scheduled_at = date.toISOString();
    const { data: article, error } = await supabase.from("articles").select("title,slug,content,category").eq("id", id).eq("status", "draft").maybeSingle();
    if (error || !article || !article.title?.trim() || !article.slug?.trim() || !article.content?.trim()) notice("Only complete draft articles can be scheduled.");
    const { data: category, error: categoryError } = await supabase.from("categories").select("name").eq("name", article.category).eq("active", true).maybeSingle();
    if (categoryError || !category) notice("Choose an active category before scheduling.");
  }
  const { data, error } = await supabase.from("articles").update({ scheduled_at, updated_at: new Date().toISOString() }).eq("id", id).eq("status", "draft").select("id").maybeSingle();
  if (error || !data) notice("Schedule was not changed. Refresh and verify the article is still a draft.");
  revalidatePath(base); revalidatePath("/admin/articles"); revalidatePath("/admin/drafts");
  notice(action === "cancel" ? "Schedule cancelled." : "Publication time saved.");
}
export default async function ScheduledArticles({ searchParams }: { searchParams: Promise<{ message?: string; page?: string }> }) {
  const supabase = await requireAdmin();
  const params = await searchParams;
  const requested = Number(params.page || 1);
  const page = Number.isSafeInteger(requested) && requested > 0 ? Math.min(requested, 100000) : 1;
  const { data, error, count } = await supabase.from("articles").select("id,title,category,scheduled_at", { count: "exact" }).eq("status", "draft").order("scheduled_at", { ascending: true, nullsFirst: false }).order("id").range((page-1)*20,page*20-1);
  const rows = data || [];
  return <main className="mx-auto max-w-[1450px] px-4 py-7 md:px-[30px] text-white">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div><p className="text-xs font-semibold uppercase tracking-widest text-[#d5ad65]">Editorial workspace</p><h1 className="mt-2 text-3xl font-bold flex items-center gap-3"><CalendarClock size={26}/> Scheduled articles</h1><p className="mt-2 text-sm text-slate-400">Choose publication times in West Africa Time (UTC+1). Review articles before scheduling.</p></div>
      <Link href="/admin/articles?status=scheduled" className="rounded-lg border border-slate-700 px-4 py-3 text-sm">View scheduled filter</Link>
    </div>
    {typeof params.message === "string" && <p role="status" className="mb-4 rounded-lg border border-slate-700 p-3 text-sm">{params.message.slice(0,200)}</p>}
    {error ? <p className="text-red-300">Unable to load drafts. Confirm the scheduling SQL was installed.</p> : rows.length === 0 ? <p className="text-slate-400">No drafts on this page.</p> : <div className="space-y-3">{rows.map(article => <section key={article.id} className="rounded-xl border border-slate-800 bg-[#101a2c] p-4">
      <div className="flex flex-wrap justify-between gap-2"><Link className="font-semibold hover:underline" href={`/admin/articles/edit?id=${encodeURIComponent(article.id)}`}>{article.title}</Link><span className="text-xs text-[#d5ad65]">{article.scheduled_at ? new Date(article.scheduled_at).getTime() <= Date.now() ? "Due — check cron or category" : "Scheduled" : "Draft"}</span></div>
      <p className="mt-2 text-xs text-slate-400">{article.category}</p>
      <form action={saveSchedule} className="mt-4 flex flex-wrap items-end gap-3"><input type="hidden" name="id" value={article.id}/><label className="text-xs text-slate-300">Publish date and time (WAT)<input type="datetime-local" name="when" defaultValue={watInput(article.scheduled_at)} required className="mt-1 block rounded-lg border border-slate-700 bg-[#080f1e] p-3 text-sm text-white [color-scheme:dark]"/></label><button name="action" value="schedule" className="rounded-lg bg-[#d5ad65] px-4 py-3 text-sm font-bold text-[#080f1e]">{article.scheduled_at ? "Reschedule" : "Schedule"}</button>{article.scheduled_at && <button name="action" value="cancel" formNoValidate className="rounded-lg border border-slate-600 px-4 py-3 text-sm">Cancel schedule</button>}</form>
    </section>)}</div>}
    <nav className="mt-6 flex items-center gap-4 text-sm" aria-label="Draft pagination">{page>1 && <Link href={`${base}?page=${page-1}`}>Previous</Link>}<span>Page {page}</span>{(count || 0)>page*20 && <Link href={`${base}?page=${page+1}`}>Next</Link>}</nav>
  </main>;
}
