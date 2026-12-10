import Link from "next/link";
import { redirect } from "next/navigation";
import { Share2 } from "lucide-react";
import { createClient } from "../../../lib/supabase/server";
import { createAdminClient } from "../../../lib/supabase/admin";
import { getBufferChannels, channelPlatform, scheduleBufferPost, type BufferChannel } from "../../../lib/buffer-social";
import { getSiteUrl } from "../../../lib/seo";

const base = "/admin/social";
const field = "rounded-lg border border-slate-700 bg-[#080f1e] p-3 text-sm text-white";
const button = "rounded-lg bg-[#d5ad65] px-4 py-3 text-sm font-semibold text-[#080f1e] disabled:opacity-40";
function notice(message:string):never { redirect(`${base}?message=${encodeURIComponent(message)}`); }
async function admin() {
  const client = await createClient();
  const {data:{user},error} = await client.auth.getUser();
  if (error || !user || user.id !== process.env.NEXT_PUBLIC_ADMIN_UID) redirect("/admin/login");
  return createAdminClient();
}
function link(slug:string,platform:string) {
  const url = new URL(`/articles/${encodeURIComponent(slug)}`,getSiteUrl());
  url.searchParams.set("utm_source",platform);
  url.searchParams.set("utm_medium","social");
  url.searchParams.set("utm_campaign","article_promotion");
  return url.toString();
}
function caption(article:{title:string;excerpt:string|null},platform:string) {
  const clean = (s:string) => s.replace(/\s+/g," ").trim();
  const title = clean(article.title);
  if (platform === "x") return Array.from(title).slice(0,200).join("") + "\n\nRead more on Kloptic.";
  return `${title}\n\n${clean(article.excerpt || "Explore the full article for more insights.")}\n\nKnow more. See further.`;
}
async function submit(form:FormData) {
  "use server";
  const db = await admin();
  const id = String(form.get("id") || "");
  const action = String(form.get("action") || "");
  const text = String(form.get("caption") || "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(id) || !text || text.length > 2800) notice("Invalid draft or caption.");
  const {data:row,error} = await db.from("orvexa_social_drafts").select("*").eq("id",id).eq("status","draft").maybeSingle();
  if (error || !row) notice("Draft unavailable or already submitted.");
  const {data:article} = await db.from("articles").select("title,slug,status").eq("id",row.article_id).maybeSingle();
  if (!article || article.status !== "published") notice("Article must be published first.");
  if (action === "save") {
    const {data:saved,error:saveError} = await db.from("orvexa_social_drafts").update({caption:text}).eq("id",id).eq("status","draft").select("id").maybeSingle();
    notice(saveError || !saved ? "Draft not saved." : "Caption saved.");
  }
  if (action !== "schedule" || form.get("approve") !== "on" || process.env.SOCIAL_AUTOMATION_ENABLED !== "true") notice("Scheduling is disabled or approval is missing.");
  const url = link(article.slug,row.platform);
  if (!url.startsWith("https://")) notice("Set SITE_URL to the public HTTPS domain.");
  const full = `${text}\n\n${url}`;
  // Conservative X length check, allowing 23 characters for the generated link.
  if (row.platform === "x" && (text.length > 250 || /[^\u0000-\u00ff]/.test(text) && text.length > 120)) notice("Shorten the X caption before scheduling.");
  if (row.platform === "linkedin" && full.length > 3000) notice("Shorten the LinkedIn caption.");
  const when = String(form.get("when") || "");
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(when)) notice("Choose a future time in WAT.");
  const date = new Date(`${when}:00+01:00`);
  if (!Number.isFinite(date.getTime()) || date.getTime() < Date.now()+120000 || new Date(date.getTime()+3600000).toISOString().slice(0,16)!==when) notice("Choose a valid time at least two minutes ahead.");
  let channels:BufferChannel[] = [];
  try { channels = await getBufferChannels(); } catch { notice("Could not verify Buffer channels."); }
  const channel = channels.find(c => c.id === form.get("channel") && channelPlatform(c) === row.platform);
  if (!channel) notice("Choose a connected channel for this platform.");
  // Atomic claim: concurrent requests cannot submit the same draft twice.
  const {data:claimed,error:claimError} = await db.from("orvexa_social_drafts").update({status:"submitting",caption:text,channel_id:channel.id,channel_name:channel.name,due_at:date.toISOString()}).eq("id",id).eq("status","draft").select("id").maybeSingle();
  if (claimError || !claimed) notice("Draft already claimed or database unavailable.");
  let post;
  try { post = await scheduleBufferPost(channel.id,full,date.toISOString()); }
  catch {
    await db.from("orvexa_social_drafts").update({status:"review_required"}).eq("id",id).eq("status","submitting");
    notice("Buffer did not confirm the post. Check Buffer before any retry; this draft is locked.");
  }
  const {error:finishError} = await db.from("orvexa_social_drafts").update({status:"submitted",buffer_post_id:post.id,due_at:post.dueAt || date.toISOString(),submitted_at:new Date().toISOString()}).eq("id",id).eq("status","submitting");
  notice(finishError ? "Buffer accepted the post, but local history was not saved. Check Buffer; do not retry." : "Scheduled in Buffer. Verify the queue before publication.");
}
export default async function SocialMedia({searchParams}:{searchParams:Promise<{message?:string;view?:string;page?:string}>}) {
  const db = await admin();
  const params = await searchParams;
  const view = ["draft","submitted","review_required","submitting"].includes(params.view || "") ? params.view! : "draft";
  const page = Math.max(1,Math.min(10000,Math.floor(Number(params.page)||1)));
  const {data:rawRows,error,count} = await db.from("orvexa_social_drafts").select("*,articles(title,slug,excerpt,cover_image,status)",{count:"exact"}).eq("status",view).order("created_at",{ascending:false}).order("id").range((page-1)*10,page*10-1);
  type Article = {title:string;slug:string;excerpt:string|null;cover_image:string|null;status:string};
  type Draft = {id:string;article_id:string;platform:string;caption:string|null;status:string;channel_name:string|null;due_at:string|null;buffer_post_id:string|null;articles:Article|null};
  const rows = rawRows as unknown as Draft[] | null;
  let channels:BufferChannel[] = [], channelError = false;
  try { channels = await getBufferChannels(); } catch { channelError = true; }
  const enabled = process.env.SOCIAL_AUTOMATION_ENABLED === "true";
  return <main className="mx-auto max-w-[1450px] px-4 py-7 md:px-[30px] text-white">
    <p className="text-xs uppercase tracking-widest text-[#d5ad65]">Editorial workspace</p><h1 className="mt-2 flex items-center gap-3 text-3xl font-bold"><Share2/> Social Media</h1>
    <p className="mt-2 text-sm text-slate-400">Review article-based drafts and schedule approved posts in Buffer. All times are WAT.</p>
    <div className="my-5 grid gap-3 md:grid-cols-2"><section className="rounded-xl border border-slate-800 bg-[#101a2c] p-4"><h2 className="font-semibold">Connected channels</h2>{channelError ? <p className="mt-2 text-sm text-amber-300">Buffer unavailable. Check server API key.</p> : channels.map(c=><p key={c.id} className="mt-2 text-sm">{c.name} — {c.service}</p>)}</section><section className="rounded-xl border border-slate-800 bg-[#101a2c] p-4"><h2 className="font-semibold">Scheduling {enabled ? "enabled" : "disabled"}</h2><p className="mt-2 text-sm text-slate-400">Local drafts are automatic. Nothing is sent without approval. <a className="underline" href="https://publish.buffer.com/" target="_blank" rel="noreferrer">Open Buffer</a></p></section></div>
    <nav className="mb-5 flex flex-wrap gap-2">{[["draft","Social drafts"],["submitted","Calendar & history"],["review_required","Needs review"],["submitting","Pending verification"]].map(([key,label])=><Link key={key} href={`${base}?view=${key}`} className={`rounded-lg px-4 py-2 text-sm ${view===key?"bg-[#d5ad65] text-[#080f1e]":"border border-slate-700"}`}>{label}</Link>)}</nav>
    {params.message && <p role="status" className="mb-4 rounded-lg border border-slate-700 p-3">{String(params.message).slice(0,250)}</p>}
    {error ? <p className="text-red-300">Unable to load drafts. Verify the SQL migration.</p> : !rows?.length ? <p className="text-slate-400">No posts in this section.</p> : <div className="space-y-4">{rows.map(row=>{const a = row.articles; if(!a) return null; const available=channels.filter(c=>channelPlatform(c)===row.platform); return <section key={row.id} className="rounded-xl border border-slate-800 bg-[#101a2c] p-5">
      <div className="flex flex-wrap justify-between gap-2"><Link href={`/admin/articles/edit?id=${encodeURIComponent(row.article_id)}`} className="font-semibold hover:underline">{a.title}</Link><span className="text-sm text-[#d5ad65]">{row.platform === "x" ? "X" : "LinkedIn"} · {row.status}</span></div>
      <p className="mt-2 break-all text-xs text-slate-400">{link(a.slug,row.platform)}</p>
      {a.cover_image && <a className="mt-2 inline-block text-xs underline" href={a.cover_image.startsWith("https://")?a.cover_image:"#"} target="_blank" rel="noreferrer">Article cover (optional manual attachment in Buffer)</a>}
      {view === "draft" ? <form action={submit} className="mt-4 space-y-3"><input type="hidden" name="id" value={row.id}/><label className="block text-sm">Caption<textarea name="caption" rows={4} required maxLength={row.platform==="x"?250:2800} defaultValue={row.caption || caption(a,row.platform)} className={`${field} mt-2 block w-full`}/></label><div className="flex flex-wrap items-end gap-3"><button name="action" value="save" className="rounded-lg border border-slate-600 px-4 py-3 text-sm">Save draft</button><label className="text-xs">Channel<select name="channel" className={`${field} mt-1 block`}><option value="">Select channel</option>{available.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label className="text-xs">Schedule (WAT)<input type="datetime-local" name="when" className={`${field} mt-1 block [color-scheme:dark]`}/></label><label className="flex gap-2 text-sm"><input type="checkbox" name="approve"/>Approve this post</label><button name="action" value="schedule" disabled={!enabled || !available.length || a.status!=="published"} className={button}>Schedule in Buffer</button></div></form> : <div className="mt-3 space-y-2 text-sm"><p className="whitespace-pre-wrap">{row.caption}</p><p>Channel: {row.channel_name || "—"}</p><p>Scheduled: {row.due_at ? new Date(row.due_at).toLocaleString("en-GB",{timeZone:"Africa/Lagos"})+" WAT" : "—"}</p><p>Buffer ID: {row.buffer_post_id || "Not confirmed"}</p><p className="text-xs text-slate-400">{row.status==="submitted" ? "Submitted to Buffer, not proof of publication. Manage or cancel in Buffer." : "Check Buffer manually. Do not retry until the outcome is known."}</p></div>}
    </section>})}</div>}
    <div className="mt-5 flex gap-4 text-sm">{page>1 && <Link href={`${base}?view=${view}&page=${page-1}`}>Previous</Link>}<span>Page {page}</span>{(count||0)>page*10 && <Link href={`${base}?view=${view}&page=${page+1}`}>Next</Link>}</div>
  </main>;
}
