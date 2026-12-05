import type { SupabaseClient } from "@supabase/supabase-js";

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  active: boolean;
  sort_order: number;
};

export async function getCategories(
  supabase: SupabaseClient,
  activeOnly = true
): Promise<Category[]> {
  let query = supabase
    .from("categories")
    .select(
      "id, name, slug, description, active, sort_order"
    )
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (activeOnly) {
    query = query.eq("active", true);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return data || [];
}