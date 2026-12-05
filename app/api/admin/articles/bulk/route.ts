import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "../../../../../lib/supabase/server";

const schema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(50),
  action: z.enum(["publish", "unpublish", "category", "delete"]),
  category: z.string().trim().min(1).max(150).optional(),
  confirmDelete: z.literal("DELETE").optional(),
});
const reply = (message: string, status: number) => NextResponse.json({ message }, { status });

export async function POST(request: Request) {
  try {
    // JSON-only same-origin browser requests; no cross-origin mutation support.
    if (!request.headers.get("content-type")?.includes("application/json") ||
        request.headers.get("sec-fetch-site") === "cross-site" ||
        request.headers.get("sec-fetch-site") === "same-site") {
      return reply("Invalid request origin or format.", 403);
    }
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user || user.id !== process.env.NEXT_PUBLIC_ADMIN_UID) {
      return reply("Administrator access required.", 403);
    }
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return reply("Invalid bulk action.", 400);
    const { action, category, confirmDelete } = parsed.data;
    const ids = [...new Set(parsed.data.ids)];
    const now = new Date().toISOString();
    // Single database statement per operation. Status predicates prevent deletion
    // of published articles and avoid resetting existing publication timestamps.
    let result;
    if (action === "publish") {
      const { data: active, error } = await supabase.from("categories").select("name").eq("active", true);
      if (error) return reply("Unable to verify active categories.", 500);
      const names = (active || []).map(item => item.name);
      if (!names.length) return reply("No active categories are available.", 409);
      result = await supabase.from("articles").update({ status: "published", published_at: now, updated_at: now }).in("id", ids).eq("status", "draft").in("category", names).select("id, slug");
    } else if (action === "unpublish") {
      result = await supabase.from("articles").update({ status: "draft", published_at: null, updated_at: now }).in("id", ids).eq("status", "published").select("id, slug");
    } else if (action === "category") {
      if (!category) return reply("Choose an active category.", 400);
      const { data, error } = await supabase.from("categories").select("name").eq("name", category).eq("active", true).maybeSingle();
      if (error || !data) return reply("Category is unavailable.", 409);
      result = await supabase.from("articles").update({ category, updated_at: now }).in("id", ids).select("id, slug");
    } else {
      if (confirmDelete !== "DELETE") return reply("Deletion requires confirmation.", 400);
      result = await supabase.from("articles").delete().in("id", ids).eq("status", "draft").select("id, slug");
    }
    if (result.error) return reply("Database operation failed. Refresh and check the current articles before retrying.", 500);
    const changed = result.data || [];
    let cacheWarning = false;
    try {
      for (const path of ["/", "/admin", "/admin/articles", "/admin/drafts", "/search", "/sitemap.xml"]) revalidatePath(path);
      for (const item of changed) revalidatePath(`/articles/${item.slug}`);
    } catch { cacheWarning = true; }
    return NextResponse.json({ changed: changed.length, skipped: ids.length - changed.length, message: `${changed.length} updated, ${ids.length - changed.length} skipped.${cacheWarning ? " Refresh public pages to check for stale content." : ""}` });
  } catch {
    return reply("Unable to complete request. Refresh and check current article statuses before retrying.", 500);
  }
}
